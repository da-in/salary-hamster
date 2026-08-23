// 항상 켜짐 모드는 토스 앱 전체에 영향을 주는 전역 상태라서, 호출이 겹치면
// 마지막에 도착한 값이 아니라 마지막에 응답한 값이 남는다. 큐로 직렬화해 둔다.
let pending: Promise<void> = Promise.resolve();

async function applyAwake(enabled: boolean): Promise<void> {
  try {
    const { Screen } = await import('@apps-in-toss/web-framework');
    await Screen.setAwakeMode({ enabled });
  } catch {
    /* browser / unsupported toss version */
  }
}

export function setScreenAwake(enabled: boolean): Promise<void> {
  pending = pending.then(() => applyAwake(enabled));
  return pending;
}
