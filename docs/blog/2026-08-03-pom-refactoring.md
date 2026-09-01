# Playwright POM, 하나도 모르는 상태에서 cart.spec.ts 리팩토링해보기

saucedemo.com으로 유저 플로우 뽑고 테스트 시나리오 짜서 `cart.spec.ts`, `checkout.spec.ts`를 완성한 다음 날, 코드를 다시 보니 같은 셀렉터와 같은 클릭 로직이 테스트마다 계속 반복되고 있었다. 특히 `checkout.spec.ts`는 거의 모든 테스트가 "Checkout 클릭 → 배송정보 입력 → Continue 클릭"으로 시작하는데, 이 4줄이 테스트 10개에 거의 그대로 복붙되어 있었다.

이걸 정리하고 싶어서 리팩토링을 시작했는데, "POM으로 리팩토링하자"는 말부터 막혔다. POM이 뭔지 몰랐기 때문이다. 그래서 오늘은 POM 개념을 배우면서 `cart.spec.ts` 하나를 실제로 리팩토링했다. 그 과정을 기록한다.

## POM(Page Object Model)이 뭔가

**한 화면(페이지)을 다루는 로직을 클래스 하나로 몰아넣는 패턴**이다.

기존 방식은 테스트 코드 안에 셀렉터가 직접 흩어져 있다.

```ts
await page.locator('[data-test="firstName"]').fill('Jane');
```

POM을 적용하면 "이 화면에 뭐가 있고 뭘 할 수 있는지"를 아는 클래스를 하나 만들고, 테스트는 그 클래스의 메서드만 호출한다.

```ts
await checkoutStepOne.fillShippingInfo('Jane', 'Doe', '12345');
```

셀렉터가 바뀌면 클래스 한 곳만 고치면 되고 테스트 코드에는 "무엇을 검증하는지"만 남아서 읽기 쉬워진다. 여러 테스트가 같은 화면 조작을 재사용할 수 있다는 것도 장점이다.

## 그 전에, 클래스가 뭔지도 몰랐다

POM을 설명 들을 때 클래스라는 말에서 또 막혔다. 클래스는 **"데이터"와 "그 데이터를 다루는 함수들"을 하나로 묶어놓은 설계도**다. 붕어빵 틀이라고 생각하면 된다. 틀 자체(클래스)는 못 먹지만 틀로 찍어낸 붕어빵(인스턴스)은 먹을 수 있다.

사실 이미 써오고 있었다. `auth.setup.ts`의 `page`가 바로 Playwright의 `Page` 클래스의 인스턴스다.

```ts
setup('authenticate as standard_user', async ({ page }) => {
  await page.goto('https://www.saucedemo.com/');
  await page.locator('[data-test="username"]').fill('standard_user');
  ...
});
```

`page.goto(...)`, `page.locator(...)`처럼 `인스턴스.메서드()` 형태로 쓰던 게 전부 클래스/인스턴스 개념이었다. 우리가 만드는 Page Object도 똑같은 원리다 — `new CheckoutStepOnePage(page)`로 인스턴스를 만들고 `checkoutStepOne.fillShippingInfo(...)`처럼 메서드를 호출한다.

## 화면 하나당 클래스 하나

`cart.spec.ts`와 `checkout.spec.ts`가 다루는 화면을 기준으로 이렇게 나눴다.

| 화면 (URL) | 클래스 이름 |
|---|---|
| inventory.html | `InventoryPage` |
| cart.html | `CartPage` |
| checkout-step-one.html | `CheckoutStepOnePage` |
| checkout-step-two.html | `CheckoutStepTwoPage` (예정) |
| checkout-complete.html | `CheckoutCompletePage` (예정) |

오늘은 `InventoryPage`, `CartPage`, `CheckoutStepOnePage` 세 개를 만들고 `cart.spec.ts`를 리팩토링했다.

## 클래스 하나의 구조

`CheckoutStepOnePage`를 예로 들면 이런 모양이다.

```ts
import { Page, Locator } from '@playwright/test';

export class CheckoutStepOnePage {
  readonly page: Page;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.firstNameInput = page.locator('[data-test="firstName"]');
    this.lastNameInput = page.locator('[data-test="lastName"]');
    this.postalCodeInput = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.cancelButton = page.locator('[data-test="cancel"]');
    this.errorMessage = page.locator('[data-test="error"]');
  }

  async fillShippingInfo(firstName: string, lastName: string, postalCode: string) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
  }

  async clickContinue() {
    await this.continueButton.click();
  }

  async clickCancel() {
    await this.cancelButton.click();
  }
}
```

세 요소로 구성된다.

1. **생성자에서 Locator를 필드로 미리 만들어둔다** — 테스트가 셀렉터 문자열을 몰라도 되게
2. **행동(action) 메서드** — `click()`, `fill()` 같은 저수준 동작을 `fillShippingInfo`, `clickContinue`처럼 화면 관점의 이름으로 감싼다
3. **검증용 필드는 메서드로 감싸지 않고 그대로 노출한다** — `errorMessage`가 그 예시다. `expect(...)`는 테스트 파일에 남겨두는 게 맞다. "무엇을 검증할지"는 테스트의 역할이지, 화면 클래스의 역할이 아니기 때문이다.

```ts
await expect(checkoutStepOne.errorMessage).toHaveText('Error: First Name is required');
```

## 상품마다 이름이 다른 버튼은 어떻게 다루나

`InventoryPage`를 만들면서 새로운 문제를 만났다. `continue`, `cancel` 버튼은 화면에 하나뿐이라 고정 필드로 되지만 add-to-cart 버튼은 상품마다 data-test가 다르다.

- `add-to-cart-sauce-labs-backpack`
- `add-to-cart-sauce-labs-bike-light`

이걸 필드로 다 나열하면 상품 개수만큼 필드가 늘어나서 확장성이 없다. 해결책은 **상품 이름을 매개변수로 받아서 그때그때 Locator를 만들어 리턴하는 메서드**다.

```ts
addToCartButton(itemSlug: string): Locator {
  return this.page.locator(`[data-test="add-to-cart-${itemSlug}"]`);
}

async addToCart(itemSlug: string) {
  await this.addToCartButton(itemSlug).click();
}
```

`addToCartButton`은 `async`가 아니다. 클릭 같은 행동을 하는 게 아니라 Locator 객체를 만들어서 돌려주기만 하기 때문이다. 실제 클릭은 `addToCart`가 담당한다.

반대로 장바구니에 담긴 걸 전부 지우는 `removeAllItems()`는 상품 이름을 몰라도 되니 특정 상품용 메서드를 재사용하면 안 된다. CSS 속성 선택자의 시작 문자열 매치(`^=`)를 그대로 써야 한다.

```ts
async removeAllItems() {
  const removeButtons = this.page.locator('[data-test^="remove-"]');
  while ((await removeButtons.count()) > 0) {
    await removeButtons.first().click();
  }
}
```

## expect를 뭣도 모르고 쓰고 있었다

리팩토링하다가 `expect`가 정확히 뭔지도 모른 채 써왔다는 걸 깨달았다. Playwright 테스트의 모든 줄은 둘 중 하나다.

1. **행동(Action)** — 페이지에 뭔가를 시킴 (클릭, 입력, 이동). 화면 상태를 바꾼다.
2. **검증(Assertion)** — 지금 상태가 원하는 대로인지 확인만 한다. 아무것도 안 바꾼다.

`expect()`는 검증에만 쓰고 반드시 `.toBeVisible()`, `.toHaveText(...)` 같은 매처를 뒤에 붙여야 실제로 검증이 일어난다.

이걸 모른 채 리팩토링하다가 실제로 버그를 냈다. backpack을 장바구니에서 제거하는 동작을 옮기면서 이렇게 썼다.

```ts
// 원본: 제거 클릭
await page.locator('[data-test="remove-sauce-labs-backpack"]').click();

// 리팩토링 중 실수: 클릭이 아니라 expect로 감싸버림
await expect(inventoryPage.removeButton('sauce-labs-backpack'));
```

`expect(locator)`만 쓰고 매처를 안 붙이면 **아무것도 검증하지 않는 빈 문장**이 된다. 에러도 안 나고 조용히 통과해버려서 겉보기엔 멀쩡한 코드처럼 보였다. 실제로는 backpack이 제거되지 않은 채로 다음 검증(배지가 '1'이어야 한다, add-to-cart 버튼이 다시 보여야 한다)까지 실행되니 그 부분에서 테스트가 실패했을 것이다. 고친 코드는 이렇다.

```ts
await inventoryPage.removeButton('sauce-labs-backpack').click();
```

같은 Locator를 쓰더라도 `.click()`을 붙이면 행동이고, `expect(...).toBeVisible()`처럼 매처를 붙이면 검증이라는 걸 이번에 확실히 알게 됐다.

## Before / After

```ts
// Before
test('여러 개 중 하나만 제거해도 나머지는 영향받지 않는다', async ({ page }) => {
  await page.locator('[data-test="add-to-cart-sauce-labs-backpack"]').click();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');

  await page.locator('[data-test="add-to-cart-sauce-labs-bike-light"]').click();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('2');

  await page.locator('[data-test="remove-sauce-labs-backpack"]').click();

  await expect(page.locator('[data-test="add-to-cart-sauce-labs-backpack"]')).toBeVisible();
  await expect(page.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');

  await page.locator('[data-test="shopping-cart-link"]').click();

  await expect(page.locator('[data-test="inventory-item-name"]')).toHaveText('Sauce Labs Bike Light');
});
```

```ts
// After
test('여러 개 중 하나만 제거해도 나머지는 영향받지 않는다', async ({ page }) => {
  const inventoryPage = new InventoryPage(page);
  const cartPage = new CartPage(page);

  await inventoryPage.addToCart('sauce-labs-backpack');
  await expect(inventoryPage.cartBadge).toHaveText('1');

  await inventoryPage.addToCart('sauce-labs-bike-light');
  await expect(inventoryPage.cartBadge).toHaveText('2');

  await inventoryPage.removeButton('sauce-labs-backpack').click();

  await expect(inventoryPage.addToCartButton('sauce-labs-backpack')).toBeVisible();
  await expect(inventoryPage.cartBadge).toHaveText('1');

  await inventoryPage.goToCart();

  await expect(cartPage.itemName).toHaveText('Sauce Labs Bike Light');
});
```

셀렉터 문자열이 테스트 코드에서 완전히 사라지고 각 줄이 "무슨 화면에서 무슨 행동/검증을 하는지"로 읽힌다.

`cart.spec.ts` 리팩토링 후 실제로 브라우저에서 돌려서 4개 테스트(setup 포함) 전부 통과하는 것까지 확인했다.

```
Running 4 tests using 3 workers
  4 passed (9.6s)
```

## 오늘 배운 것 정리

- **POM**: 화면 하나당 클래스 하나. 셀렉터와 화면 조작 로직을 클래스에 몰아넣고 테스트는 메서드 호출만 한다.
- **클래스/인스턴스**: 클래스는 설계도, 인스턴스는 `new`로 찍어낸 실체. Playwright의 `page` 자체가 `Page` 클래스의 인스턴스였다.
- **행동 vs 검증**: `expect` + 매처가 없으면 검증이 아니다. 이 구분을 몰라서 실제 버그를 냈었다.
- **파라미터화된 Locator 메서드**: 상품처럼 개수가 정해지지 않은 요소는 고정 필드 대신, 이름을 매개변수로 받아 Locator를 리턴하는 메서드로 처리한다.
- **검증용 필드는 메서드로 감싸지 않는다**: `errorMessage`, `itemName`처럼 "확인만 하는" 대상은 Locator 그대로 노출하고 `expect`는 테스트 파일에 남긴다.

## 다음에 할 일

`checkout.spec.ts`를 마저 리팩토링하려면 `CheckoutStepTwoPage`, `CheckoutCompletePage`가 더 필요하다. 이번에 배운 패턴(고정 필드, 파라미터화된 메서드, 검증용 필드 구분)을 그대로 적용해서 이어갈 예정이다.

