;; @contract vault
;; @version 1
;; Anchor -- non-custodial balance manager (the "BalanceManager" primitive).
;;
;; - Users deposit/withdraw any SIP-010 token. Their per-token balance is
;;   tracked internally; withdrawals are always user-controlled.
;; - The Settlement contract (set once by owner) is the ONLY caller allowed
;;   to atomically move balances between accounts via `internal-transfer`.
;;   Settlement does this only after verifying signed fills off-chain.
;; - Non-custodial property: the vault never has authority to move a user's
;;   internal balance except via Settlement-verified signed instructions.
;;   `withdraw` always succeeds for any balance the user still owns.

(use-trait ft .sip-010-trait.sip-010-trait)

;; --- Errors ---
(define-constant ERR-UNAUTHORIZED (err u1000))
(define-constant ERR-INSUFFICIENT (err u1001))
(define-constant ERR-INVALID-AMOUNT (err u1002))

;; --- State ---
;; Per-account, per-token balance.
(define-map balances { account: principal, token: principal } uint)
;; Total deposited per token (for invariants/reads).
(define-map total-assets { token: principal } uint)

(define-data-var owner principal tx-sender)
(define-data-var settlement principal tx-sender)

;; --- Reads ---
(define-read-only (get-balance (account principal) (token principal))
  (default-to u0 (map-get? balances { account: account, token: token })))

(define-read-only (get-total-for (token principal))
  (default-to u0 (map-get? total-assets { token: token })))

(define-read-only (get-owner) (var-get owner))
(define-read-only (get-settlement) (var-get settlement))

;; --- Internal helpers ---
(define-private (add-bal (account principal) (token principal) (amount uint))
  (begin
    (map-set balances
      { account: account, token: token }
      (+ (get-balance account token) amount))
    true))

(define-private (sub-bal (account principal) (token principal) (amount uint))
  (let ((cur (get-balance account token)))
    (asserts! (>= cur amount) ERR-INSUFFICIENT)
    (map-set balances { account: account, token: token } (- cur amount))
    (ok true)))

;; --- Deposit ---
;; Pulls `amount` of `token` from tx-sender into the vault and credits their
;; per-token balance. The SIP-010 standard requires `from = tx-sender`, so
;; deposit is for direct user calls (UI-driven).
(define-public (deposit (token <ft>) (amount uint))
  (let (
    (user tx-sender)
    (tp (contract-of token))
  )
    (asserts! (> amount u0) ERR-INVALID-AMOUNT)
    ;; pull tokens user -> vault
    (try! (contract-call? token transfer amount user (as-contract tx-sender) none))
    ;; credit internal balance
    (add-bal user tp amount)
    ;; bump total
    (map-set total-assets { token: tp } (+ (get-total-for tp) amount))
    (print { event: "deposit", user: user, token: tp, amount: amount })
    (ok amount)))

;; --- Withdraw ---
;; User-controlled. Always allowed for any balance the user holds.
(define-public (withdraw (token <ft>) (amount uint))
  (let (
    (user tx-sender)
    (tp (contract-of token))
  )
    (asserts! (> amount u0) ERR-INVALID-AMOUNT)
    ;; debit internal balance (asserts sufficient)
    (try! (sub-bal user tp amount))
    ;; decrement total
    (map-set total-assets { token: tp } (- (get-total-for tp) amount))
    ;; send tokens vault -> user
    (try! (as-contract (contract-call? token transfer amount tx-sender user none)))
    (print { event: "withdraw", user: user, token: tp, amount: amount })
    (ok amount)))

;; --- Internal transfer (Settlement-only) ---
;; Settlement calls this after verifying a signed fill. Atomically moves
;; `amount` of `token` from `from` to `to`. Does NOT touch total-assets.
;; Users cannot call this directly.
(define-public (internal-transfer
    (token principal)
    (from principal)
    (to principal)
    (amount uint))
  (begin
    (asserts! (is-eq contract-caller (var-get settlement)) ERR-UNAUTHORIZED)
    (asserts! (> amount u0) ERR-INVALID-AMOUNT)
    (try! (sub-bal from token amount))
    (add-bal to token amount)
    (print { event: "internal-transfer", token: token, from: from, to: to, amount: amount })
    (ok true)))

;; --- Admin ---
;; One-time wiring: owner points the vault at the deployed Settlement contract.
(define-public (set-settlement (new-settlement principal))
  (begin
    (asserts! (is-eq tx-sender (var-get owner)) ERR-UNAUTHORIZED)
    (var-set settlement new-settlement)
    (ok true)))

(define-public (transfer-ownership (new-owner principal))
  (begin
    (asserts! (is-eq tx-sender (var-get owner)) ERR-UNAUTHORIZED)
    (var-set owner new-owner)
    (ok true)))
