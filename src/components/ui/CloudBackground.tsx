const CLOUD_PALETTE = [
  '#e2f5dc', // 1. Soft Leaf Green
  '#fff1d6', // 2. Warm Peach
  '#daf0fc', // 3. Sky Blue
  '#f0def8', // 4. Soft Lavender
  '#fde2e6', // 5. Soft Rose Pink
  '#fde8d4', // 6. Soft Apricot Orange
  '#eef8ce', // 7. Fresh Lime
  '#d5f3ed', // 8. Mint Aqua
  '#fce4ec', // 9. Blush Rose
  '#e8f5e9', // 10. Pale Meadow Green
  '#ede7f6', // 11. Pale Lilac
  '#e0f7fa', // 12. Soft Cyan Ice
  '#fff8e1', // 13. Pale Amber Cream
  '#fbe9e7', // 14. Soft Coral Mist
  '#f3e5f5', // 15. Light Heather Purple
  '#e8eaf6', // 16. Periwinkle Mist
  '#e0f2f1', // 17. Seafoam Mint
  '#f9fbe7', // 18. Pale Chartreuse
  '#fff3e0', // 19. Honey Peach
  '#f1f8e9', // 20. Spring Sprout Green
  '#e1f5fe', // 21. Glacier Blue
  '#ffe0b2', // 22. Golden Wheat
  '#dcedc8', // 23. Pistachio Green
  '#f8bbd0', // 24. Cherry Blossom Pink
  '#e1bee7', // 25. Orchid Tint
  '#c8e6c9', // 26. Clover Green
  '#ffebee', // 27. Petal Pink
  '#d1c4e9', // 28. Soft Violet
  '#b2dfdb', // 29. Cool Sage Aqua
  '#ffecb3', // 30. Sunlight Yellow
  '#ffccbc', // 31. Papaya Tint
  '#d7ccc8', // 32. Warm Sandstone
  '#cfd8dc', // 33. Morning Mist
  '#c5cae9', // 34. Twilight Blue
  '#b3e5fc', // 35. Powder Blue
  '#b2ebf2', // 36. Lagoon Tint
  '#dcedc1', // 37. Olive Sprout
  '#ffd3b6', // 38. Cantaloupe Tint
  '#ffaaa5', // 39. Coral Tint
  '#a8e6cf', // 40. Sweet Pea Green
] as const;

const CLOUD_PATHS = [
  'M 25,90 C 5,90 2,65 18,48 C 30,30 55,34 70,22 C 86,5 122,5 142,18 C 162,28 175,38 186,50 C 200,64 198,90 182,108 C 166,126 142,130 124,136 C 96,146 64,142 45,126 C 28,112 25,98 25,90 Z',
  'M 20,82 C 2,82 0,55 16,38 C 30,22 58,26 72,16 C 90,4 128,4 146,18 C 164,30 178,36 190,52 C 202,68 198,95 180,114 C 162,130 138,132 120,138 C 96,148 62,145 42,126 C 24,108 20,92 20,82 Z',
  'M 28,95 C 6,95 2,68 18,50 C 32,32 58,38 72,25 C 90,8 126,6 146,18 C 166,28 180,44 192,54 C 206,70 202,98 184,116 C 166,132 142,134 122,140 C 94,150 64,144 46,128 C 30,114 26,102 28,95 Z',
  'M 22,86 C 4,86 0,60 16,42 C 32,24 60,30 74,18 C 92,4 130,4 148,18 C 166,30 182,40 192,58 C 204,78 198,104 178,122 C 158,134 134,134 116,140 C 90,150 60,144 42,124 C 26,106 22,94 22,86 Z',
] as const;

export default function CloudBackground({ index }: { index: number }) {
  const fill = CLOUD_PALETTE[index % CLOUD_PALETTE.length];
  const path = CLOUD_PATHS[index % CLOUD_PATHS.length];

  return (
    <svg
      viewBox="0 0 200 150"
      aria-hidden="true"
      className="absolute inset-0 w-full h-full -z-0 transition-transform duration-300 group-hover:scale-105 pointer-events-none"
      preserveAspectRatio="none"
    >
      <path d={path} fill={fill} />
    </svg>
  );
}
