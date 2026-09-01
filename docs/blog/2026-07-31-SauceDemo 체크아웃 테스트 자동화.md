## 오늘 한 일

1. saucedemo.com 체크아웃 플로우(장바구니 → 배송정보 입력 → 주문 확인 → 완료)를 직접 탐색
2. 발견한 내용에서 테스트 시나리오 12개 도출
3. Gherkin(Given/When/Then)으로 시나리오 문서화 → `tests/features/checkout.feature`
4. 시나리오를 Playwright 테스트 코드로 변환 → `tests/checkout.spec.ts`
5. chromium/firefox/webkit 3개 브라우저에서 전체 통과 확인 후 커밋

## 도출한 테스트 시나리오

1. Continue Shopping → 상품 목록 페이지 이동
2. Checkout → 배송정보 입력 화면 이동
3. 배송정보 입력 화면 Cancel → 장바구니 화면 복귀
4. First Name 미입력 → 에러 메세지
5. Last Name 미입력 → 에러 메세지
6. Zip/Postal Code 미입력 → 에러 메세지
7. 배송정보 모두 입력 → 주문 확인 화면 이동
8. 주문 확인 화면에서 상품/가격 정보 확인
9. 주문 확인 화면 Cancel → 주문 취소 + 상품 목록 이동
10. Finish → 주문 완료 안내 + Back Home/PDF 버튼 노출
11. Back Home → 상품 목록 이동
12. Generate PDF order → PDF 다운로드

## 새로 배운 Playwright / 테스트 설계 개념

### 1. 정규식(regex)으로 URL 검증하기

```tsx
await expect(page).toHaveURL(/inventory\.html/);
```

- `.`은 정규식에서 "아무 문자 하나"를 뜻하는 특수문자다. 진짜 마침표를 의미하려면 `\.`로 이스케이프해야 함
- 문자열을 그대로 넣으면 완전 일치. 정규식을 넣으면 부분/패턴 매치도 가능

### 2. 네거티브 테스트에서 원인을 격리하기

필수 입력값 검증 테스트(4~6번)에서는 테스트하려는 필드 하나만 비우고 나머지는 채움.

```tsx
// Last Name만 비우고 나머지는 채워서 "Last Name이 원인"임을 명확히 함
await page.locator('[data-test="firstName"]').fill('Jane');
await page.locator('[data-test="postalCode"]').fill('12345');
```

→ 전부 비운 채로 테스트하면 같은 에러가 떠도 "어떤 필드 때문인지" 코드만 보고 알 수 없음

### 3. 금액 비교는 하드코딩 대신 계산으로

```tsx
const itemPrice = parseFloat(
  (
    await page.locator('[data-test="inventory-item-price"]').innerText()
  ).replace('$', ''),
);
const subtotal = parseFloat(
  (await page.locator('[data-test="subtotal-label"]').innerText()).match(
    /[\d.]+/,
  )![0],
);

expect(subtotal).toBeCloseTo(itemPrice, 2);
```

- `.match(/[\d.]+/)`: "숫자 또는 마침표가 1개 이상 연속"되는 부분만 추출하는 정규식 ("Item total: $29.99" → "29.99")
- `!`: TypeScript에서 "이 값은 null이 아님을 보장한다"는 non-null assertion
- `toBeCloseTo(값, 2)`: 부동소수점 오차(0.1+0.2 !== 0.3 같은 문제)를 허용하고 소수점 n자리까지 비교 — 금액처럼 계산된 숫자를 비교할 때 `toBe`보다 안전함

### 4. 파일 다운로드 검증 패턴

```tsx
const downloadPromise = page.waitForEvent('download');
await page.locator('[data-test="generate-pdf-order"]').click();
const download = await downloadPromise;

expect(download.suggestedFilename()).toMatch(/\.pdf$/);
```

- 다운로드는 클릭과 동시에 발생하는 비동기 이벤트라서 클릭하기 전에 리스너(`waitForEvent`)를 먼저 걸어둬야 이벤트를 놓치지 않음
- 순서: 리스너 등록(Promise 생성) → 트리거(클릭) → 대기(await)

## 다음에 학습할 것

- Page Object Model(POM): 페이지별 로케이터/액션을 클래스로 분리해 유지보수성 높이기
- Custom Fixture: 반복되는 배송정보 입력 로직(4~11번 테스트에서 중복)을 재사용 가능한 형태로 추출
