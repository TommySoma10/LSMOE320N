#!/bin/bash
# Uso: tests/run_all.sh [quick|full]   (quick ~ 15 minuti, full ~ 35-40 minuti)
cd "$(dirname "$0")/.." || exit 1
export MODE=${1:-quick}; fail=0
python3 build.py dist >/dev/null || exit 1
run(){ echo "== $1"; shift; "$@" || fail=1; }
run "1 compatibilità mondi" node tests/t1_compat.js
run "2 mondo" node tests/t2_world.js
run "3 stabilità e calibrazione" node tests/t3_long.js
run "4 giocatore casuale" node tests/t4_fuzz.js
run "4b criptovalute personali" node tests/t6_crypto.js
run "4c interfaccia cripto" python3 tests/t7_ui_crypto.py
run "4c2 interfaccia cripto iPad" python3 tests/t7_ui_crypto.py dist/MercatoVivo_iPad.html 820 1180
run "4d cripto: niente sfruttamento" node tests/t8_cripto_abusi.js
run "4e ricarico, anti-truffa, numeri" node tests/t9_ricarico.js
run "4f modifica TER" node tests/t10_ter.js
run "4g interfaccia TER" python3 tests/t11_ui_ter.py
run "4h obbligazioni societarie" node tests/t12_obbligazioni.js
run "4i interfaccia obbligazioni" python3 tests/t13_ui_bond.py
run "4i2 interfaccia obbligazioni iPad" python3 tests/t13_ui_bond.py dist/MercatoVivo_iPad.html 820 1180
run "4j varietà mandati e clienti" node tests/t14_varieta.js
run "4k ETF e fondi a leva" node tests/t15_leva.js
run "4l interfaccia leva" python3 tests/t16_ui_leva.py
run "4l2 interfaccia leva iPad" python3 tests/t16_ui_leva.py dist/MercatoVivo_iPad.html 820 1180
run "4m richieste su misura" node tests/t17_richieste.js
run "4m2 interfaccia richieste" python3 tests/t18_ui_richieste.py
run "4m3 interfaccia richieste iPad" python3 tests/t18_ui_richieste.py dist/MercatoVivo_iPad.html 820 1180
run "4n micro-settori" node tests/t19_microsettori.js
run "4o riferimenti GICS" node tests/t20_riferimenti.js
run "4p pesi dei profili e ordine per P/E" python3 tests/t21_ui_pesi_pe.py
run "4p2 pesi e P/E iPad" python3 tests/t21_ui_pesi_pe.py dist/MercatoVivo_iPad.html 820 1180
run "4q richieste e scaffale della banca" node tests/t22_richieste_scaffale.js
run "4q2 scaffale interfaccia" python3 tests/t23_ui_scaffale.py
run "4q3 scaffale interfaccia iPad" python3 tests/t23_ui_scaffale.py dist/MercatoVivo_iPad.html 820 1180
run "4r attivita (44 sottosettori)" node tests/t24_attivita.js
run "4r2 attivita interfaccia" python3 tests/t25_ui_attivita.py
run "4r3 attivita interfaccia iPad" python3 tests/t25_ui_attivita.py dist/MercatoVivo_iPad.html 820 1180
run "4s benchmark mercato" node tests/t26_benchmark.js
run "4t bilancio e analisi delle societa" node tests/t27_bilancio.js
run "4t2 interfaccia bilancio" python3 tests/t28_ui_bilancio.py
run "4t3 interfaccia bilancio iPad" python3 tests/t28_ui_bilancio.py dist/MercatoVivo_iPad.html 820 1180
run "4u indice di riferimento dei fondi" node tests/t29_benchmark_fondi.js
run "4u2 interfaccia indice fondi" python3 tests/t30_ui_benchmark.py
run "4u3 interfaccia indice fondi iPad" python3 tests/t30_ui_benchmark.py dist/MercatoVivo_iPad.html 820 1180
run "4v persone e organizzazione" node tests/t31_persone.js
run "4v2 interfaccia persone" python3 tests/t32_ui_persone.py
run "4v3 interfaccia persone iPad" python3 tests/t32_ui_persone.py dist/MercatoVivo_iPad.html 820 1180
run "4w strategia e prodotti" node tests/t33_strategia.js
run "4w2 interfaccia strategia" python3 tests/t34_ui_strategia.py
run "4w3 interfaccia strategia iPad" python3 tests/t34_ui_strategia.py dist/MercatoVivo_iPad.html 820 1180
run "4x rischi e protezione" node tests/t35_rischi.js
run "4x2 interfaccia rischi" python3 tests/t36_ui_rischi.py
run "4x3 interfaccia rischi iPad" python3 tests/t36_ui_rischi.py dist/MercatoVivo_iPad.html 820 1180
run "5 interfaccia iPhone (Compatto)" python3 tests/t5_ui.py dist/MercatoVivo.html 360 780
[ "$MODE" = full ] && run "5b interfaccia iPhone (Esteso)" python3 tests/t5_ui.py dist/MercatoVivo.html 360 780 Esteso
[ "$MODE" = full ] && run "5c interfaccia iPad" python3 tests/t5_ui.py dist/MercatoVivo_iPad.html 820 1180
echo; [ $fail = 0 ] && echo "TUTTO OK ($MODE)" || echo "ERRORI ($MODE)"; exit $fail
