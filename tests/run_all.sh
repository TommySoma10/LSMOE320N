#!/bin/bash
# Uso: tests/run_all.sh [quick|full]
# Le prove non dipendono l'una dall'altra: ne girano più insieme (JOBS, di norma 3 su 4 processori) e ogni risultato esce intero quando la prova finisce.
# JOBS=1 le esegue una dopo l'altra. ONLY='assicuraz|rischi' limita alle prove con quel nome. I log restano nella cartella indicata in fondo.
cd "$(dirname "$0")/.." || exit 1
export MODE=${1:-quick}; JOBS=${JOBS:-3}; OUT=$(mktemp -d); n=0
python3 build.py dist >/dev/null || exit 1
run(){
  local t="$1"; shift
  if [ -n "$ONLY" ] && ! [[ "$t" =~ $ONLY ]]; then return; fi
  while [ "$(jobs -rp | wc -l)" -ge "$JOBS" ]; do wait -n; done
  n=$((n+1)); local f="$OUT/$(printf %03d $n)"
  ( s=$SECONDS; "$@" >"$f.log" 2>&1; r=$?; echo $r >"$f.rc"; e=""; [ $r = 0 ] || e=" ERRORE $r"; printf '%s\n' "== $t ($((SECONDS-s)) s)$e" "$(cat "$f.log")" ) &
}
run "1 compatibilità mondi" node tests/t1_compat.js
run "1b nomi doppi" node tests/t45_nomi.js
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
run "4y titoli realistici, perdite e fallimenti" node tests/t37_titoli_realistici.js
run "4z richieste dei risparmiatori e fondo monetario" node tests/t38_risparmiatori.js
run "4z2 interfaccia risparmiatori" python3 tests/t39_ui_risparmiatori.py
run "4z3 interfaccia risparmiatori iPad" python3 tests/t39_ui_risparmiatori.py dist/MercatoVivo_iPad.html 820 1180
run "6 computer intelligente" node tests/t40_computer_intelligente.js
run "6b interfaccia consigli" python3 tests/t41_ui_consigli.py
run "6b2 interfaccia consigli iPad" python3 tests/t41_ui_consigli.py dist/MercatoVivo_iPad.html 820 1180
run "6c correzioni: periodi, formazione, linee" node tests/t42_correzioni.js
run "6d compagnia assicurativa" node tests/t44_assicurazione.js
run "6d2 interfaccia assicurazione" python3 tests/t43_ui_assicurazione.py
run "6d3 interfaccia assicurazione iPad" python3 tests/t43_ui_assicurazione.py dist/MercatoVivo_iPad.html 820 1180 dark
run "6e gruppo multinazionale" node tests/t46_multinazionale.js
run "6e2 interfaccia multinazionale" python3 tests/t47_ui_multinazionale.py
run "6e3 interfaccia multinazionale iPad" python3 tests/t47_ui_multinazionale.py dist/MercatoVivo_iPad.html 820 1180 dark
run "6f private equity" node tests/t48_private_equity.js
run "6f2 interfaccia private equity" python3 tests/t49_ui_private_equity.py
run "6f3 interfaccia private equity iPad" python3 tests/t49_ui_private_equity.py dist/MercatoVivo_iPad.html 820 1180 dark
run "6g percorsi e carriera" node tests/t50_traguardi.js
run "6g2 interfaccia percorsi" python3 tests/t51_ui_traguardi.py
run "6g3 interfaccia percorsi iPad" python3 tests/t51_ui_traguardi.py dist/MercatoVivo_iPad.html 820 1180 dark
run "6h concorrenti delle società" node tests/t52_concorrenti.js
run "6h1 errori delle partite lunghe" node tests/t54_partite_lunghe.js
run "6h2 interfaccia concorrenti" python3 tests/t53_ui_concorrenti.py
run "6h3 interfaccia concorrenti iPad" python3 tests/t53_ui_concorrenti.py dist/MercatoVivo_iPad.html 820 1180 dark
run "6i riapertura veloce e salvataggi grandi" python3 tests/t55_ui_riapertura.py
run "6i2 riapertura veloce iPad" python3 tests/t55_ui_riapertura.py dist/MercatoVivo_iPad.html 820 1180
run "6j errori trovati premendo a caso" node tests/t57_errori_trovati.js
run "6k primi passi" python3 tests/t56_ui_primi_passi.py
run "6k2 primi passi iPad" python3 tests/t56_ui_primi_passi.py dist/MercatoVivo_iPad.html 820 1180 dark
run "5 interfaccia iPhone (Compatto)" python3 tests/t5_ui.py dist/MercatoVivo.html 360 780
[ "$MODE" = full ] && run "5b interfaccia iPhone (Esteso)" python3 tests/t5_ui.py dist/MercatoVivo.html 360 780 Esteso
[ "$MODE" = full ] && run "5c interfaccia iPad" python3 tests/t5_ui.py dist/MercatoVivo_iPad.html 820 1180
wait; fail=0; tot=0
for f in "$OUT"/*.rc; do tot=$((tot+1)); [ "$(cat "$f")" = 0 ] || fail=1; done
[ "$tot" = "$n" ] && [ "$n" -gt 0 ] || fail=1
echo; echo "Log in $OUT"
if [ $fail = 0 ]; then echo "TUTTO OK ($MODE, $tot prove)"; else echo "ERRORI ($MODE, $tot prove)"; fi
exit $fail
