// 目前可選的封面圖片（public/images）
export const postImages = Array.from({ length: 10 }, (_, index) => {
  const number = String(index + 1).padStart(2, "0");
  return { src: `/images/tarot-${number}.jpg`, label: `圖片 ${number}` };
});
