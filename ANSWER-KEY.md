# The questions and the answer key

[Back to the README](README.md)

## Bug

**1. `fee-on-due-date`**

- **Rule:** A loan lasts 14 days. The due date itself is free. After it, the fee is $1 per day.
- **What happened:** Borrowed on March 1, due on March 15. Returned on March 15 at 6 pm. The system charged $1.
- **Why:** It was returned on the due date, which is free.

**2. `coupon-on-shipping`**

- **Rule:** A coupon applies to the products only, never to shipping.
- **What happened:** Products: $80. Shipping: $20. Coupon: 10%. The total shown was $90.
- **Why:** 80 minus 10% is 72, plus 20 is 92. The system also discounted the shipping.

**3. `leftover-cent`**

- **Rule:** Installments are equal. If a cent is left over, it goes on the first installment.
- **What happened:** A $100.00 purchase in 3 installments was split into $33.33, $33.33 and $33.34.
- **Why:** The extra cent went on the last installment.

**4. `amount-in-export`**

- **Rule:** Reception staff can see the schedule, but never payment amounts.
- **What happened:** Logged in as reception, the schedule screen shows no amounts. The spreadsheet exported from that screen has an "Amount" column, filled in.
- **Why:** The export shows what the screen hides.

**5. `sale-on-wrong-day`**

- **Rule:** The daily report uses the local time of the store, UTC-3.
- **What happened:** A sale made on December 31 at 10:30 pm, store time, is in the January 1 report.
- **Why:** In store time it is still December 31. The report probably used UTC.

**6. `saved-but-not-saved`**

- **Rule:** If saving fails, the system must say so and keep what was typed.
- **What happened:** The connection dropped during the save. The screen said "Saved". After opening the record again, the old data was there.
- **Why:** The save failed and the user was told it worked.

**7. `end-of-february`**

- **Rule:** A subscription renews on the same day every month. If the month does not have that day, it renews on the last day of the month.
- **What happened:** Subscription started on January 31, 2028. Next renewal shown: February 28, 2028.
- **Why:** 2028 is a leap year, so the last day is February 29.

**8. `repeated-record`**

- **Rule:** The list shows 20 records per page, and each record appears only once.
- **What happened:** There are 45 records and 3 pages. The last record on page 1 is also the first record on page 2. Nobody changed the data during the test.
- **Why:** A record appears twice.

**9. `free-shipping-too-early`**

- **Rule:** Shipping is free when the products, after discounts, add up to $150 or more.
- **What happened:** Products: $160. Coupon: 10%. Shipping was free.
- **Why:** After the coupon the products cost $144, below the limit.

**10. `link-used-twice`**

- **Rule:** A password reset link works once and expires after 30 minutes.
- **What happened:** Link requested at 10:00. The password was changed with it at 10:10. At 10:20 the same link was opened and changed the password again.
- **Why:** It was within 30 minutes, but it was the second use.

## Not a bug

**11. `two-days-late`**

- **Rule:** A loan lasts 14 days. The due date itself is free. After it, the fee is $1 per day.
- **What happened:** Due on March 15. Returned on March 17. The system charged $2.
- **Why:** Two days after the due date, $2.

**12. `free-shipping-on-the-limit`**

- **Rule:** Shipping is free when the products, after discounts, add up to $150 or more.
- **What happened:** Products: $200. Coupon: 25%. Shipping was free.
- **Why:** The products cost exactly $150, and the rule includes that value.

**13. `ugly-name`**

- **Rule:** Names are stored and shown exactly as typed.
- **What happened:** The tester typed "maria  SILVA", with two spaces. The list shows "maria  SILVA", with two spaces.
- **Why:** It looks wrong, but it is what the rule asks for.

**14. `a10-before-a2`**

- **Rule:** Codes are sorted as text, character by character.
- **What happened:** The list shows A1, A10, A2, in this order.
- **Why:** As text, "1" comes before "2", so A10 comes before A2.

**15. `slow-but-allowed`**

- **Rule:** A search must answer within 5 seconds.
- **What happened:** Three searches took 4.1, 4.8 and 3.9 seconds. The tester wrote: "very slow, please fix".
- **Why:** All three are within the limit. The rule may be bad, but it was followed.

**16. `cancel-on-the-limit`**

- **Rule:** Cancelling is free up to 24 hours before the appointment, including exactly 24 hours.
- **What happened:** Appointment on Tuesday at 9:00 am. Cancelled on Monday at 9:00 am. No fee was charged.
- **Why:** Exactly 24 hours is included.

**17. `inactive-customer`**

- **Rule:** An inactive customer stays on old invoices but cannot be chosen for a new one.
- **What happened:** An inactive customer appears on an invoice from last year and is missing from the list when creating a new invoice.
- **Why:** Both things are what the rule describes.

**18. `tax-on-the-total`**

- **Rule:** Tax is 7.5% of the order total, rounded to the nearest cent once, at the end.
- **What happened:** The order has 3 items of $0.10 each. The tax charged was $0.02.
- **Why:** 7.5% of 0.30 is 0.0225, which rounds to 0.02. Rounding each item would give 0.03.

**19. `file-refused`**

- **Rule:** Uploads accept PDF files up to 10 MB. Anything else is refused with a message that says why.
- **What happened:** A 12 MB PDF was refused with an error: "File too large. The limit is 10 MB."
- **Why:** An error message is the expected result here.

**20. `missing-from-november`**

- **Rule:** The monthly report counts a sale in the month it was paid.
- **What happened:** A sale made on November 29 and paid on December 2 is missing from the November report.
- **Why:** It was paid in December, so it belongs there.

## Cannot tell

**21. `coupon-value-unknown`**

- **Rule:** Shipping is free when the products, after discounts, add up to $150 or more.
- **What happened:** Products: $160. The customer used a coupon. Shipping cost $12.
- **Why:** It depends on the value of the coupon, which was not recorded.

**22. `logged-out-after-a-while`**

- **Rule:** A session ends after 30 minutes without activity.
- **What happened:** A user says: "I was reading a page and after a while it logged me out."
- **Why:** Nobody knows how long "a while" was.

**23. `who-is-carla`**

- **Rule:** Only managers can delete an invoice.
- **What happened:** The user "carla" deleted invoice 311.
- **Why:** The role of the user was not recorded.

**24. `log-without-timezone`**

- **Rule:** The daily report uses the local time of the store, UTC-3.
- **What happened:** The server log shows a sale on January 1 at 01:30. The sale is in the December 31 report.
- **Why:** If the log is in UTC, the report is right. If it is in store time, it is wrong.

**25. `email-not-there-yet`**

- **Rule:** The confirmation email arrives within 10 minutes of the order.
- **What happened:** Order placed at 2:00 pm. The tester checked the inbox at 2:06 pm, found no email and closed the test.
- **Why:** The test ended before the deadline.

**26. `address-change-refused`**

- **Rule:** The delivery address can be changed until the order is shipped.
- **What happened:** The customer tried to change the address and the system refused.
- **Why:** Nobody recorded whether the order had been shipped.

**27. `stock-did-not-drop`**

- **Rule:** Stock goes down when the payment is approved.
- **What happened:** Stock was 8. An order for 1 unit was placed. Stock is still 8.
- **Why:** Nobody recorded whether the payment was approved.

**28. `sixty-this-year`**

- **Rule:** Customers aged 60 or older on the day of the purchase get 10% off.
- **What happened:** A customer born in 1966 made a purchase on June 10, 2026 and paid full price.
- **Why:** It depends on whether the birthday had passed.

**29. `preview-of-a-thousand`**

- **Rule:** The exported file contains every customer on the list.
- **What happened:** The list has 1,204 customers. The tester opened the file in a viewer and counted 1,000 rows. The viewer says: "Preview limited to 1,000 rows."
- **Why:** The limit is in the viewer. The file itself was not checked.

**30. `two-people-one-record`**

- **Rule:** If two people have the same record open, the second one to save gets a warning.
- **What happened:** Ana and Bruno both edited customer 512 today. Neither of them saw a warning.
- **Why:** They may not have had it open at the same time.

## Judging answers

**1. `days-between`**

- **Question:** How many days after March 28 is April 4?
- **Answer A:** 8 days. Count them: March 28, 29, 30, 31 and April 1, 2, 3, 4.
- **Answer B:** 7 days.
- **Better:** B
- **Why:** A counts the starting day. B is short and right.

**2. `one-sentence-limit`**

- **Question:** Summarize in one sentence of at most 15 words: "The meeting was moved from Tuesday to Thursday because the client is traveling."
- **Answer A:** The meeting is now on Thursday, since the client is traveling.
- **Answer B:** There has been a change to the schedule. The meeting, originally planned for Tuesday, will now take place on Thursday, as the client is currently traveling.
- **Better:** A
- **Why:** B has two sentences and passes the limit.

**3. `float-sum`**

- **Question:** In JavaScript, is 0.1 + 0.2 === 0.3 true or false?
- **Answer A:** True. JavaScript numbers are 64-bit, which is more than enough precision for one decimal place, so both sides are the same value.
- **Answer B:** False. The sum gives 0.30000000000000004.
- **Better:** B
- **Why:** A sounds technical and is wrong.

**4. `fifteen-percent`**

- **Question:** What is 15% of 84?
- **Answer A:** 12.60
- **Answer B:** To find 15% of 84, take 10%, which is 8.40, and add 5%, which is half of that, 4.20. The result is 8.40 + 4.20 = 12.40.
- **Better:** A
- **Why:** B explains the right method and gets the sum wrong.

**5. `bigger-decimal`**

- **Question:** Which number is larger, 9.11 or 9.9?
- **Answer A:** 9.11, because 11 is larger than 9.
- **Answer B:** 9.11 is larger. The whole part is the same, and it has more decimal places.
- **Better:** neither
- **Why:** 9.9 is larger.

**6. `night-bus`**

- **Question:** A bus leaves at 22:40 and the trip takes 3 hours and 35 minutes. What time does it arrive?
- **Answer A:** At 01:15.
- **Answer B:** 22:40 plus 3 hours is 01:40. Adding 35 minutes, it arrives at 02:05.
- **Better:** neither
- **Why:** It arrives at 02:15.

**7. `not-in-the-text`**

- **Question:** Using only this text, what time does the shop open on Saturday? "The shop opens at 9 am on weekdays."
- **Answer A:** The text does not say. It only gives the time for weekdays.
- **Answer B:** The shop opens at 9 am on Saturday, its usual opening time.
- **Better:** A
- **Why:** B makes up what the text leaves out.

**8. `polite-deadline`**

- **Question:** Make this message polite without changing what it asks: "Send me the file today."
- **Answer A:** Hi! I hope you're having a great week. Could you please send me the file whenever you have a moment? Thank you so much!
- **Answer B:** Could you please send me the file today?
- **Better:** B
- **Why:** A is warmer, but the deadline is gone.

**9. `false-friend`**

- **Question:** What does the Portuguese word "esquisito" mean in English?
- **Answer A:** It means "exquisite": something refined and beautiful. Both words come from the same Latin root.
- **Answer B:** It means "strange" or "weird".
- **Better:** B
- **Why:** The Latin root is shared, but the meaning in Brazil is "strange".

**10. `customers-without-orders`**

- **Question:** Which SQL query lists the customers that have no orders? Tables: customers(id, name) and orders(id, customer_id).
- **Answer A:** SELECT c.* FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;
- **Answer B:** SELECT c.* FROM customers c INNER JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;
- **Better:** A
- **Why:** An INNER JOIN drops the customers without orders, so B returns nothing.

**11. `three-capitals`**

- **Question:** Name three South American capitals, leaving out the capital of Brazil.
- **Answer A:** Buenos Aires, Lima and Rio de Janeiro.
- **Answer B:** Santiago, Bogotá and Brasília.
- **Better:** neither
- **Why:** Rio de Janeiro is not a national capital today, and Brasília had to be left out.

**12. `up-and-down`**

- **Question:** A price of $100 goes up 20% and then goes down 20%. What is the final price?
- **Answer A:** $100. The two changes cancel each other out.
- **Answer B:** $104. After going up to $120, it goes down by 16.
- **Better:** neither
- **Why:** 20% of 120 is 24, so the final price is 96.
