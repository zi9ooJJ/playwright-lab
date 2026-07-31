# 이 파일은 문서(참고용) Gherkin이며, 별도 BDD 러너로 실행되지 않는다.
# 실제 구현/실행은 tests/checkout.spec.ts (예정)가 담당한다.

Feature: 장바구니 및 체크아웃 플로우

  Scenario: Continue Shopping으로 상품 목록 복귀
    Given 장바구니 목록 조회 화면(/cart.html)에 있다
    When Continue Shopping 버튼을 누르면
    Then 상품 목록 페이지로 이동한다

  Scenario: Checkout으로 배송정보 입력 화면 진입
    Given 장바구니 목록 조회 화면에 있다
    When Checkout 버튼을 누르면
    Then 배송정보 입력 화면으로 이동한다

  Scenario: 배송정보 입력 화면에서 Cancel
    Given 배송정보 입력 화면에 있다
    When Cancel 버튼을 누르면
    Then 이전 화면인 장바구니 목록 조회 화면으로 이동한다

  Scenario: First Name 미입력 검증
    Given 배송정보 입력 화면에서 First Name을 입력하지 않았다
    When Continue 버튼을 누르면
    Then 'Error: First Name is required' 에러 메세지가 노출된다

  Scenario: Last Name 미입력 검증
    Given 배송정보 입력 화면에서 Last Name을 입력하지 않았다
    When Continue 버튼을 누르면
    Then 'Error: Last Name is required' 에러 메세지가 노출된다

  Scenario: Zip/Postal Code 미입력 검증
    Given 배송정보 입력 화면에서 Zip/Postal Code를 입력하지 않았다
    When Continue 버튼을 누르면
    Then 'Error: Postal Code is required' 에러 메세지가 노출된다

  Scenario: 배송정보 입력 완료 후 주문 확인 화면 진입
    Given 배송정보 입력 화면에서 First Name, Last Name, Zip/Postal Code를 모두 입력했다
    When Continue 버튼을 누르면
    Then 주문 확인(Checkout Overview) 화면으로 이동한다

  Scenario: 주문 확인 화면에서 주문 정보 확인
    Given 주문 확인 화면에 있다
    Then 담은 상품 목록과 가격(Item total, Tax, Total) 정보를 확인할 수 있다

  Scenario: 주문 확인 화면에서 Cancel
    Given 주문 확인 화면에 있다
    When Cancel 버튼을 누르면
    Then 주문 요청이 취소되며 상품 목록 페이지로 이동한다

  Scenario: Finish로 주문 완료
    Given 주문 확인 화면에 있다
    When Finish 버튼을 누르면
    Then 주문 완료 안내 문구와 Back Home / Generate PDF order 버튼이 노출된다

  Scenario: Back Home으로 상품 목록 복귀
    Given 주문 완료 안내 화면에 있다
    When Back Home 버튼을 누르면
    Then 상품 목록 화면으로 이동한다

  Scenario: Generate PDF order로 주문내역 다운로드
    Given 주문 완료 안내 화면에 있다
    When Generate PDF order 버튼을 누르면
    Then 주문내역 PDF 파일이 다운로드된다
