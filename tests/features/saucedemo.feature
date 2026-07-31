# 이 파일은 문서(참고용) Gherkin이며, 별도 BDD 러너로 실행되지 않는다.
# 실제 구현/실행은 아래 스펙 파일이 담당한다:
#   - Scenario 1        -> tests/errorLogin.spec.ts
#   - Scenario 2, 3, 4  -> tests/cart.spec.ts

Feature: SauceDemo 로그인 및 장바구니

  Scenario: 로그인 실패 (locked_out_user)
    Given saucedemo.com 로그인 페이지에 진입했다
    When 잠긴 계정으로 로그인을 시도하면
    Then 'Epic sadface: Sorry, this user has been locked out.' 에러 메세지가 노출된다

  Scenario: 장바구니 담기
    Given 상품 메인 페이지에서
    When 'Sauce Labs Backpack' 상품을 장바구니에 담으면
    Then 장바구니에 해당 상품이 추가되며 장바구니 아이콘에 담긴 상품 개수만큼 표시된다
    And 'Add to cart' 버튼명이 'Remove'로 바뀐다

  Scenario: 장바구니 제거 (단일 상품)
    Given 상품 메인 페이지에 진입했고 'Sauce Labs Backpack' 상품만 장바구니에 담겨있음
    When 'Sauce Labs Backpack' 상품을 장바구니에서 제거하면
    Then 해당 상품이 장바구니에서 즉시 제거되고 장바구니에 담긴 아이템이 없어 숫자 배지가 사라진다
    And 'Remove' 버튼이 'Add to cart'로 변경된다

  Scenario: 장바구니 제거 (복수 상품 중 하나)
    Given 상품 메인 페이지에 진입했고 'Sauce Labs Backpack', 'Sauce Labs Bike Light' 상품 총 2개가 장바구니에 담겨있음
    When 'Sauce Labs Backpack' 상품을 장바구니에서 제거하면
    Then 해당 상품이 장바구니에서 즉시 제거되고 'Sauce Labs Bike Light' 상품은 장바구니에 남아있다
    And 장바구니에 담긴 아이템을 표시하는 배지에 숫자가 2에서 1로 변경된다
