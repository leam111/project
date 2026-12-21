-- Allow the "shoes" category.
alter table closet drop constraint category_check;

alter table closet
  add constraint category_check
  check (category in ('top', 'bottom', 'shoes'));

-- Looks can include optional shoes. Deleting the shoes deletes those looks,
-- the same as tops and bottoms.
alter table outfits
  add column shoes_id bigint references closet(id) on delete cascade;

-- Shoes are part of what makes a look unique.
-- NULLS NOT DISTINCT: two looks without shoes still count as duplicates.
alter table outfits
  drop constraint outfits_user_id_top_id_bottom_id_key;

alter table outfits
  add constraint outfits_unique_look
  unique nulls not distinct (user_id, top_id, bottom_id, shoes_id);