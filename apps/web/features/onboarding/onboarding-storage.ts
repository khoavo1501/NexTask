const ONBOARDING_KEY = 'nextask-onboarding';

/**
 * Hướng dẫn bắt đầu được lưu theo tab (sessionStorage): chỉ xuất hiện sau lần đăng ký
 * đầu tiên trong tab đó và biến mất khi người dùng bỏ qua hoặc hoàn tất.
 * Giá trị: `start` (chưa có board) hoặc `board:<boardId>` (đang chờ thêm note / mời đồng đội).
 */

export function markOnboardingStart(): void {
  try {
    window.sessionStorage.setItem(ONBOARDING_KEY, 'start');
  } catch {
    // Trình duyệt chặn sessionStorage: bỏ qua hướng dẫn, không ảnh hưởng luồng đăng ký.
  }
}

export function getOnboardingState(): string | null {
  try {
    return window.sessionStorage.getItem(ONBOARDING_KEY);
  } catch {
    return null;
  }
}

export function setOnboardingBoard(boardId: string): void {
  try {
    window.sessionStorage.setItem(ONBOARDING_KEY, `board:${boardId}`);
  } catch {
    // Không lưu được thì vẫn chuyển sang board mới.
  }
}

export function clearOnboarding(): void {
  try {
    window.sessionStorage.removeItem(ONBOARDING_KEY);
  } catch {
    // Bỏ qua khi sessionStorage bị chặn.
  }
}
