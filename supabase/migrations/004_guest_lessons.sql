begin;

-- Preserve the ordering of same-day completions without letting note edits
-- move an old lesson to the top. Historical rows keep their unknown time.
alter table public.pilot_records add column completion_logged_at timestamptz;
create function public.pilot_stamp_completion() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not new.done then
    new.completion_logged_at := null;
  elsif tg_op = 'INSERT' then
    new.completion_logged_at := clock_timestamp();
  elsif not old.done then
    new.completion_logged_at := clock_timestamp();
  else
    new.completion_logged_at := old.completion_logged_at;
  end if;
  return new;
end;
$$;
revoke all on function public.pilot_stamp_completion() from public, anon, authenticated;
create trigger pilot_stamp_completion before insert or update on public.pilot_records
for each row execute function public.pilot_stamp_completion();

-- Catalog IDs in LMS order, one line per chapter. Do not accept the catalog
-- from the caller: arbitrary subsets would allow probing private progress.
create or replace function public.pilot_guest_progress()
returns jsonb language sql stable security definer set search_path = '' as $$
  with outlines(course_order, course, lesson_ids) as (
    values
      (1, 'Private Pilot Made Easy', array[
        5510,5526,9048,9049,9050,5515,5516,5517,9051,9044,9045,9046,9047,9052,9236,9242,
        9217,9218,9219,9220,9221,9222,9223,9224,9225,9226,9227,9228,9229,9230,9231,9232,9233,9234,5561,
        6061,9318,9319,9320,9321,9322,9323,9324,9325,5564,9326,9327,9328,9329,9330,9331,9433,9332,9333,9334,5591,5592,5593,9360,
        5594,5596,5597,5598,5599,5600,5601,5602,5603,5604,5605,5606,5607,5608,9428,5609,5610,5611,5612,5613,5614,5615,5616,5617,5618,5619,5620,5621,5622,5623,5624,5625,5626,5627,5628,5629,5630,5631,5632,5633,5634,5635,5636,5637,9442,5638,5639,5640,9361,5641,5642,5643,5644,5645,5646,5647,5648,5649,
        5651,5653,5654,5655,5656,5657,5658,5659,5660,5661,5662,5663,5664,5665,5666,5667,5668,5669,5670,5671,5672,5673,5674,5675,5676,5677,5678,5679,5680,5681,5682,5683,5684,5685,5686,5687,5688,5689,5690,5691,5692,5693,5694,5695,5696,5697,5698,5699,5700,5701,5702,5703,5704,7496,
        5705,
        5708,5710,5711,5712,5713,5714,5715,5716,5717,5718,5719,5720,5721,5722,5723,5724,5725,5726,
        5727,5729,5730,5731,5732,5733,5734,5735,5736,5737,5738,5739,5740,5741,5742,5743,5744,5745,5746,5747,9362,5748,5749,5750,5751,5752,5753,5754,5755,5756,5757,5758,5759,7497,
        9392,9393,9394,9395,9396,9397,9398,9399,9400,9401,9402,5773,9403,9404,9405,9406,9407,9408,9409,5786,5791,7498,
        8868,8869,8870,8871,8872,8873,8902,5803,8874,8875,8876,8877,8878,8879,8880,5817,8881,8882,8883,5820,5824,
        5825,
        8700,8701,8702,8796,8703,5848,8797,8704,8798,5849,8799,8800,8801,8802,5850,8803,8705,8804,8805,8806,8807,8808,5851,5852,
        8424,8425,8426,8427,8428,5862,8429,8430,8431,8432,8433,5869,5870,
        5912,
        8137,8138,8139,8140,5896,8141,8142,8283,8143,8144,8145,8146,8147,5897,8148,8149,8150,8151,8284,8316,5898,5892,
        8285,8286,8287,8288,8289,8337,8290,8291,8292,8293,5909,5910,5911,
        6059,
        5914,5916,5917,5918,5919,5920,5921,5922,5923,5924,5925,5926,5929,5930,5927,5940,5942,5931,5932,5933,5934,5935,5938,5936,5937,5943,5944,5939,5941,5945,5946,5947,5948,5949,
        7987,7988,5977,7989,7990,7991,9647,7992,5978,7993,7994,5979,7995,7996,7997,7998,5980,5981,5982,5983,
        6198,
        7766,7767,7768,7769,7775,7770,7771,6027,7772,7773,7774,7776,7777,6028,7778,7779,7780,7781,7782,6029,7783,7784,7785,7786,7787,6030,7788,7789,7790,7791,7794,7795,7797,8832,8833,8834,8835,7792,7793,6031,9783,9784,
        7513,7501,7506,7503,7504,7500,7505,7510,7512,7502,6047,7508,6049,7507,7509,7511,7514,6056,6057,
        9080,
        6062,6063,6064,6065,6066,6067,6068,6069,6071,6072,6073,6074,9437,6075,6076,6077,6078,6079,6080,6081,6082,6083,6084,6085,6086,6087,6088,6089,6090,6091,6092,
        6093,6094,6095,6096,6097,6098,6099,6100,6101,6102,9391,6103,6104,6105,6106,6107,7564,9363,
        9785,9786,9787,9788,9789,9790,9791,
        6108,6109,6110,8767,6111,6112,6113,6130,6114,6115,6116,6117,6118,6119,6120,6121,6122,6123,6124,6125,6131,6126,6127,6128,6129,6132,9792,6133,8671,
        6134,6135,6136,6137,6138,6139,6140,6141,6142,6143,6144,6145,6146,6147,6148,
        6149,6151,6152,6153,6154,6155,6156,6157,
        6169,6170,6171,6172,6173,6174,6175,6176,6177,6178,6179,6180,6181,6182,6183,6184,6185,6186,6187,6188,6189,6190,6199,6200,
        6191,6192,6193,6194,6195,6196,6197,
        9081,
        6201,6203,6202,6204,6205,7587,6206,6207,6208,6209,6210,6211,7558
      ]),
      (2, 'Radio Communications Made Easy', array[
        1479,1480,1481,1482,1483,
        1484,1485,1486,1487,1488,
        1489,1490,1491,1492,1493,1494,1495,1496,1497,1499,1500,1501,1503,1504,1505,1506,1507,1508,1509,1510,1511,1512,1513,1514,1515,1516,1517,1518,
        1519,1520,1521,1522,1523,1524,1525,1526,1527,1528,1529,1530,1531,1532,1533,1534,1535,1536,1537,1538,1539,1540,1541,1542,1543,1544,1545,1546,1548,1549,1550,1551,1552,1553,1554,1555,1556,1557,1558,1559,1560,1561,1562,
        1563,1564,1566,1567,1568,1569,1570,1571,
        1573,1574,1575,1576,1577,1578,1579,1580,1581,1582,1583,1584,1585,1586,1587,1588,1589,1590,1591,1592,1593,1594,1595,1596,
        1597,1598
      ]),
      (3, 'Checkride Made Easy', array[
        7245,7246,
        7249,7250,7251,7252,7253,7254,
        7255,7256,7257,7258,7259,7260,
        7261,7262,7263,
        7264,7265,7266,7267,7268,7269,7270,
        7271,7272,7273,
        7274,7275,7276,7277,7278,7279,7280,7281,7282,7283,7284,7285,7286,7287,7288,7289,7290,7291,7292,7293,7294,7295,7296,7297,7298,7299,7300,7301,7302,
        7303,7304,7305
      ])
  ), catalog as (
    select course_order, course, lesson_id, position
    from outlines cross join lateral unnest(lesson_ids) with ordinality as lesson(lesson_id, position)
  ), owner_records as (
    select r.* from public.pilot_records r join auth.users u on u.id = r.owner_id
    where u.raw_app_meta_data -> 'planner_owner' = 'true'::jsonb
  ), finished as (
    select c.*, r.completed_on, r.completion_logged_at, r.day
    from catalog c join owner_records r on r.course = c.course
      and r.starter_slot = 'pilot-institute:' || c.lesson_id and r.kind = 'Lesson' and r.done
  ), latest as (
    select * from finished
    order by coalesce(completed_on, day) desc, completion_logged_at desc nulls last,
             course_order desc, position desc limit 1
  ), upcoming as (
    select c.lesson_id from catalog c
    where not exists (select 1 from finished f where f.lesson_id = c.lesson_id)
      and not exists (select 1 from owner_records r where r.kind = 'Milestone' and r.done
                      and r.starter_slot = 'course-completion:' || c.course)
    order by (c.course = (select course from latest)) desc nulls last, c.course_order, c.position
    limit 1
  )
  select jsonb_build_object(
    'flight_minutes', coalesce(sum(minutes) filter (where kind = 'Flight journal'), 0),
    'lessons_completed', count(*) filter (where kind = 'Lesson' and done),
    'milestones_completed', count(*) filter (where kind = 'Milestone' and done),
    'next_lesson_id', (select lesson_id from upcoming),
    'last_lesson_id', (select lesson_id from latest)
  ) from owner_records;
$$;
revoke all on function public.pilot_guest_progress() from public;
grant execute on function public.pilot_guest_progress() to anon, authenticated;
commit;
