export const PRODUCT_SELECT = `
  select
    p.id,
    p.category_id,
    p.name,
    p.slug,
    p.short_description,
    p.description,
    p.material,
    p.dimensions,
    p.price_from,
    p.image_url,
    p.whatsapp_number,
    p.is_featured,
    p.is_published,
    p.sort_order,
    coalesce(rv.average_rating, 0) as average_rating,
    coalesce(rv.review_count, 0) as review_count,
    ss.phone as store_phone,
    c.name as category_name,
    c.slug as category_slug
  from products p
  join categories c on c.id = p.category_id
  cross join (
    select phone from site_settings order by id asc limit 1
  ) ss
  left join (
    select
      product_id,
      round(avg(rating) filter (where is_approved = true), 1) as average_rating,
      count(*) filter (where is_approved = true) as review_count
    from reviews
    group by product_id
  ) rv on rv.product_id = p.id
`;
