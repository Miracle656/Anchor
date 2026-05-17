;; @contract mock-sbtc
;; Local/testnet sBTC stand-in. Public `mint` for the demo faucet.
;; On mainnet this contract is replaced by the canonical sBTC token.

(define-fungible-token sbtc)

(define-constant ERR-UNAUTHORIZED (err u100))

(define-public (transfer
    (amount uint)
    (sender principal)
    (recipient principal)
    (memo (optional (buff 34))))
  (begin
    (asserts! (is-eq tx-sender sender) ERR-UNAUTHORIZED)
    (try! (ft-transfer? sbtc amount sender recipient))
    (match memo to-print (print to-print) 0x)
    (ok true)))

(define-read-only (get-name) (ok "Mock sBTC"))
(define-read-only (get-symbol) (ok "sBTC"))
(define-read-only (get-decimals) (ok u8))
(define-read-only (get-balance (who principal)) (ok (ft-get-balance sbtc who)))
(define-read-only (get-total-supply) (ok (ft-get-supply sbtc)))
(define-read-only (get-token-uri) (ok none))

;; Public faucet -- anyone can mint to themselves (testnet/devnet only).
(define-public (mint (amount uint) (recipient principal))
  (ft-mint? sbtc amount recipient))
