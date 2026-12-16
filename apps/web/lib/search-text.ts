/** Bỏ dấu tiếng Việt và chữ hoa để tìm kiếm gần đúng. */
export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}
