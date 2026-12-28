---
title: "The Difference Between Transparency and Accountability"
seo_title: "The Difference Between Transparency and Accountability | Rick Mark-Penwell"
date: "2026-12-28 12:30:00 -0700"
description: "Congress can publish every amendment and still leave us guessing who benefits. How I’d use AI to find out while there’s still time to change the bill."
tags: [AI, accountability, transparency, Congress]
render_with_liquid: false
---

If one word in a bill is worth a million dollars to my company, I can afford to hire somebody to get Congress to change it.

How much would you have to spend to find out which word I paid him to change?

In [Who Gets to Correct the Machine?](/blog/who-gets-to-correct-the-machine/) I made up a mayor who gave vendors thirty days to bid on backup generators for the city’s schools. The city changed the specifications twenty hours before bids closed. A parent reading the original solicitation and the amendment could do the arithmetic herself.

I gave the parent a considerable advantage when I wrote that article. I told her which amendment to read.

## The Lantern Party’s school generator bill

Let’s give the schools a little federal money to buy those generators. I’m going to make up a political party, a congresswoman, a company and a set of contracts so we can do the accounting all the way down to the dollar.

It’s April. Representative Nora Vale of the Lantern Party has a bill to divide $4 million equally among school districts that **ordered** a backup generator before January 1. Forty districts qualify. That’s $100,000 apiece.

I own Switchyard Generator Works. I sold twenty of those districts a generator for $250,000 apiece. I won the bids in part because I was willing to put the following guarantee in my contracts.

> If the district’s federal grant comes in below $150,000, Switchyard will refund the difference, up to $50,000.

I figured there’d be about twenty-five applicants. Apparently I’m better at selling generators than I am at counting school districts.

If the bill passes as it came out of committee, I’ll owe twenty school districts $50,000 each.

On Thursday night Vale offers an amendment. Strike *ordered* and insert *received*. The House votes Friday morning.

I keep generators in stock. All twenty of my customers took delivery in December. My competitor builds to order. All twenty of its customers took delivery in January.

Try Vale’s change. Then try keeping the order deadline and making each district show a delivery receipt before it gets paid. All forty districts have their receipts by April. What happens if one district is late filing the paperwork?

<style>
#lantern {margin:24px 0 12px;border:1px solid var(--hairline);border-radius:12px;background:var(--surface-raised);overflow:hidden;font-size:15px;line-height:1.45;font-variant-numeric:tabular-nums}
#lantern fieldset {min-width:0;border:0;margin:0;padding:0;display:flex;gap:8px;justify-content:center}
#lantern legend {width:100%;text-align:center;padding:0 0 10px;color:var(--ink-muted)}
#lantern label {cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px}
#lantern fieldset label {flex:0 1 170px;border-radius:6px;border:1px solid var(--hairline);font-weight:600;font-size:17px}
#lantern input {margin:0;flex:none;width:16px;height:16px;accent-color:var(--accent)}
#lantern fieldset label:has(:checked) {background:var(--accent-tint);border-color:var(--accent);color:var(--accent)}
#lantern label:has(:focus-visible) {outline:3px solid var(--signal);outline-offset:2px}
#lantern .bill {padding:20px 16px;text-align:center;background:var(--surface)}
#lantern .bill p {font:20px/1.5 Georgia,serif;max-width:44ch;margin:16px auto 0;text-wrap:balance}
#lantern mark {background:var(--accent-tint);color:var(--accent);font-weight:bold;padding:1px 4px}
#lantern .ledger {padding:20px clamp(14px,4vw,26px)}
#lantern .line {display:flex;justify-content:space-between;gap:10px;align-items:baseline}
#lantern .line b {white-space:nowrap}
#lantern .strip {height:24px;display:flex;overflow:hidden;border-radius:4px;margin:12px 0;background:repeating-linear-gradient(130deg,var(--accent) 0 5px,var(--accent-tint) 5px 8px)}
#lantern .strip span {background:var(--signal)}
#lantern .key {display:inline-block;width:12px;height:12px;border-radius:2px;margin-right:7px;background:var(--signal)}
#lantern .late {background:repeating-linear-gradient(130deg,var(--accent) 0 3px,var(--accent-tint) 3px 5px)}
#lantern .grants {display:grid;gap:7px}
#lantern .refund {margin-top:13px;padding-top:13px;border-top:1px solid var(--hairline)}
#lantern .proof {padding:0 12px 10px;margin-top:14px;background:var(--surface);border-left:3px solid var(--signal)}
#lantern .proof label {justify-content:start;font-weight:600}
#lantern .proof .line {flex-wrap:wrap;gap:4px 12px}
#lantern .net {margin-top:18px;border-top:1px solid var(--hairline);padding-top:16px}
#lantern .net p {font-weight:600;margin-bottom:12px}
#lantern .changes {display:grid;grid-template-columns:repeat(3,1fr);gap:12px;color:var(--ink-muted)}
#lantern .changes b {display:block;color:var(--ink);font:600 clamp(18px,3vw,23px)/1.4 var(--font-mono)}
#lantern .changes [data-gain] {color:var(--signal)}
#lantern .changes [data-loss] {color:var(--accent)}
#lantern-table {margin-bottom:18px}
#lantern-table summary {cursor:pointer;color:var(--accent);font-size:15px;font-weight:600}
#lantern-table table {margin-top:10px}
@media (prefers-reduced-motion:no-preference) {#lantern .strip span {transition:width .38s ease-in-out}}
@media (max-width:560px) {
  #lantern fieldset {display:grid;grid-template-columns:1fr 1fr}
  #lantern fieldset label:last-child {grid-column:1/-1}
  #lantern .changes {grid-template-columns:1fr;gap:6px}
  #lantern .changes div {display:flex;justify-content:space-between;gap:8px;align-items:baseline}
  #lantern .bill p {font-size:18px}
  #lantern-table :is(td,th) {padding:5px;font-size:13px;overflow-wrap:normal}
}
@media print {#lantern, #lantern-table summary {display:none}}
</style>
<section id="lantern" aria-label="The Lantern Party’s fictional generator bill" hidden>
  <div class="bill">
    <fieldset>
      <legend>Choose a version of the bill</legend>
      <label><input type="radio" name="lantern-word" value="ordered" checked>ordered</label>
      <label><input type="radio" name="lantern-word" value="received">received</label>
      <label><input type="radio" name="lantern-word" value="proof">ordered + proof</label>
    </fieldset>
    <p aria-live="polite">Divide $4 million equally among districts that <mark>ordered</mark> a generator before January 1.<span data-clause hidden> Release each district’s payment only after it submits <mark>proof of delivery</mark>.</span></p>
  </div>
  <div class="ledger">
    <div aria-live="polite" aria-atomic="true">
    <div class="line"><strong><span data-count></span> eligible districts</strong><b><span data-grant></span> each</b></div>
    <div class="strip" aria-hidden="true"><span></span></div>
    <div class="grants">
      <div class="line"><span><i class="key"></i>20 December deliveries</span><b data-dec></b></div>
      <div class="line"><span><i class="key late"></i>20 January deliveries</span><b data-jan></b></div>
    </div>
    <div class="line refund"><span>Refunds Switchyard owes its districts</span><b data-refund></b></div>
    </div>
    <div class="proof" hidden>
      <label><input type="checkbox" name="missing-receipt">Hold back one January district’s receipt</label>
      <div aria-live="polite" aria-atomic="true">
        <div class="line"><span>Ready to pay</span><strong data-ready></strong></div>
        <div class="line"><span>Reserved until proof arrives</span><strong data-pending></strong></div>
      </div>
    </div>
    <div class="net" aria-live="polite" aria-atomic="true">
      <p>Final change from the committee bill after refunds</p>
      <div class="changes">
        <div>December districts <b data-customers></b></div>
        <div>January districts <b data-others></b></div>
        <div>Switchyard <b data-supplier></b></div>
      </div>
    </div>
  </div>
</section>
<details id="lantern-table" open>
<summary>Compare all three versions after delivery</summary>

| Final amounts | Ordered | Received | Ordered + proof |
| --- | ---: | ---: | ---: |
| Federal spending | $4M | $4M | $4M |
| Eligible districts | 40 | 20 | 40 |
| Grant per district | $100k | $200k | $100k |
| December grants | $2M | $4M | $2M |
| January grants | $2M | $0 | $2M |
| Switchyard refunds | $1M | $0 | $1M |

The third version keeps the January 1 order cutoff. Each district’s grant waits for its receipt. The table assumes all forty receipts have been filed.

</details>
<script>
(() => {
  const panel = document.querySelector('#lantern')
  const table = document.querySelector('#lantern-table')
  const receipt = panel.querySelector('[name="missing-receipt"]')
  const budget = 4000000, customers = 20, others = 20
  const usd = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD', maximumFractionDigits:0})
  function distribute(version, missingReceipt = false) {
    const count = customers + (version === 'received' ? 0 : others)
    const grant = budget / count
    // A missing receipt delays one payment without changing anyone's award.
    const pending = version === 'proof' && missingReceipt ? grant : 0
    const refund = customers * Math.min(50000, Math.max(0, 150000 - grant))
    return {count, grant, refund, dec: customers * grant, jan: budget - customers * grant, pending, ready: budget - pending}
  }
  const original = distribute('ordered')
  function change(field, delta) {
    field.textContent = (delta > 0 ? '+' : '') + usd.format(delta)
    field.toggleAttribute('data-gain', delta > 0)
    field.toggleAttribute('data-loss', delta < 0)
  }
  function render() {
    const version = panel.querySelector('input[type=radio]:checked').value
    const now = distribute(version, receipt.checked)
    const word = version === 'received' ? 'received' : 'ordered'
    panel.querySelector('mark').textContent = panel.querySelector('input[value="' + word + '"]').labels[0].textContent.trim()
    panel.querySelector('[data-clause]').hidden = version !== 'proof'
    panel.querySelector('.proof').hidden = version !== 'proof'
    panel.querySelector('[data-count]').textContent = now.count
    for (const key of ['grant','dec','jan','refund','ready','pending']) {
      const field = panel.querySelector('[data-' + key + ']')
      const value = usd.format(now[key])
      if (field.textContent !== value) field.textContent = value
    }
    panel.querySelector('.strip span').style.width = (100 * now.dec / budget) + '%'
    const saved = original.refund - now.refund
    change(panel.querySelector('[data-customers]'), now.dec - original.dec - saved)
    change(panel.querySelector('[data-others]'), now.jan - original.jan)
    change(panel.querySelector('[data-supplier]'), saved)
  }
  panel.addEventListener('change', render)
  render()
  panel.hidden = false
  table.open = false
  let expanded
  window.addEventListener('beforeprint', () => { expanded = table.open; table.open = true })
  window.addEventListener('afterprint', () => { table.open = expanded })
})()
</script>

Under Vale’s *received* amendment, the other districts lose $2 million. My customers come out a million ahead after giving up their refunds. I keep the other million.

Under *ordered + proof*, a missing receipt holds up one district’s $100,000 check. It doesn’t give me a dime.

You can read every line of the federal budget and you’ll never find a payment to Switchyard Generator Works. The document that tells you how much I stand to make is sitting in a filing cabinet at the school district.

## How I’d audit a bill

When I review a change to software, I get to see what the author deleted. I can also run the old and new versions against the same inputs and see whose results changed. I’d like both of those things when I review a change to a law.

Give me the text the committee approved, the text scheduled for a vote and the law each version would amend. Apply the edits. If the definition of *purchase* lives three statutes away from the appropriation, go get it. Show me the two versions of the rule side by side and link every change back to the page it came from.

Then find me the school that gets a different answer. Here are three purchases I’d try in a test, including an order too late to qualify either way.

| Order placed | Equipment received | Ordered | Received | Ordered + proof |
| --- | --- | --- | --- | --- |
| December 10 | December 28 | Eligible | Eligible | Pay on proof |
| December 10 | January 3 | Eligible | Ineligible | Pay on proof |
| January 2 | January 3 | Ineligible | Ineligible | Ineligible |

I’d give the language model the job of finding the definition and suggesting the second row. I can compare dates in a spreadsheet. The part I’d most like to automate is reading forty purchase agreements looking for any provision where the price depends on the size of the grant. My sales manager calls it a guarantee. The school board minutes call it a rebate. The district accountant booked it as a receivable.

That middle row is also how I’d test a proposed simplification. You can save me a great deal of reading by putting the definition next to the appropriation. If you save me another paragraph by deleting an exception for equipment delayed in transit, I want to see which schools lose money. Somebody has a policy decision to make.

A one-word amendment can be a very effective way to steer public money. A page of exceptions can be what keeps it from happening. I don’t know how to tell the difference by counting words.

## What did the Lantern Party vote for?

Friday morning, Vale tells the House that a district can place an order on December 31, collect the grant and cancel the order. She wants a delivery receipt before the Treasury cuts a check. I think that’s a perfectly good idea.

Another member of her own party offers to keep the December 31 order deadline and withhold payment until the district produces a delivery receipt. All forty districts have their receipts by now. That proposal costs me a million dollars.

The Lantern Party has twelve seats. On the vote to let the January deliveries count, eleven of its members vote yes. Vale votes no. The proposal fails 217 to 218. The House adopts Vale’s December delivery deadline and all twelve members of the Lantern Party vote for the final bill.

I’d have a question for Vale. *What did the December delivery deadline accomplish that requiring a receipt before payment wouldn’t have accomplished?*

Now give the auditor three more fictional records. I’ve linked the real databases where I’d go looking for each one.

* A [lobbying disclosure](https://lda.gov/filings/public/filing/search/) says my company hired a firm to work on school generator grants.
* A [campaign filing](https://www.fec.gov/data/) shows that our PAC contributed to Vale’s reelection.
* Her last [annual financial disclosure](https://disclosures-clerk.house.gov/FinancialDisclosure) lists an ownership interest in Switchyard.

I’ve given you enough information to calculate my company’s benefit to the penny. How much did Vale make?

We don’t even know if she still owns the stock.

## What you can check today

I went looking for tools that could do some of this work today. [QuorumCivic](https://share.quorumcivic.app/) [uses AI to flag provisions](https://apps.apple.com/us/app/quorumcivic-congress-tracker/id6764619093) that deserve a closer read and puts [votes, trades and campaign contributions](https://quorumcivic.app/) within reach of the same reader. [CongressMCP](https://www.congressmcp.com/federal/) offers an AI client a way to look up changes to the U.S. Code and [search lobbying and financial disclosures](https://www.congressmcp.com/solutions/accountability-disclosures/).

I particularly like one choice [Officium](https://officium.vote/patterns) made. It checks annual disclosures alongside stock trades. If I founded the generator company in 1985 and haven’t sold a share since, you could spend the rest of your life watching my trades.

Those are places I’d start. I haven’t tested the paid features or measured how often the tools miss something. I did try looking up one provision where a member’s potential financial interest would have been awfully hard to find in a stock portfolio.

## A short test with a real bill

In November 2025, [Section 213 of a federal spending bill](https://www.govinfo.gov/content/pkg/PLAW-119publ37/html/PLAW-119publ37.htm#:~:text=requiring%20senate%20notification%20for%20disclosure%20of%20senate%20data) gave senators a right to sue the United States over certain violations of rules governing access to Senate data. A senator who prevailed could recover at least $500,000 per violation. The provision reached back to January 1, 2022.

A [2023 FBI memo](https://www.grassley.senate.gov/download/2026-01-07-fbi-production-to-chairman-grassley?download=1#page=43) listed [eight senators and one representative](https://www.grassley.senate.gov/news/news-releases/biden-fbi-spied-on-eight-republican-senators-as-part-of-arctic-frost-investigation-grassley-oversight-reveals) whose telephone records analysts had examined. **None of those nine members of Congress was charged with a crime in that investigation.** [The special counsel confirmed that in congressional testimony](https://www.govinfo.gov/content/pkg/CHRG-119hhrg62659/html/CHRG-119hhrg62659.htm#:~:text=You%20are%20correct%20that%20the%20only%20person). The memo alone couldn’t tell me whether anyone had a valid civil claim.

All eight senators [voted for the spending bill](https://www.senate.gov/legislative/LIS/roll_call_votes/vote1191/vote_119_1_00618.htm). Seven of them also [voted for the bill](https://www.senate.gov/legislative/LIS/roll_call_votes/vote1192/vote_119_2_00020.htm) that [repealed the provision](https://www.govinfo.gov/content/pkg/PLAW-119publ75/html/PLAW-119publ75.htm#:~:text=Section%20213%20of%20title%20II%20of%20division%20C). Here’s [my comparison of both votes for all 100 senators (CSV)](/assets/data/congress/senate-votes-section-213.csv).

I can tell you exactly how each senator voted on two spending bills. I can’t give you a roll call on the $500,000 minimum from either one.

## Who audits the auditor?

When I looked up Section 213 on [Docket](https://congressdocket.us/bill/119-hr-5371), the summary explained when a court could delay notifying a senator. It stopped short of the damages. On [Public Law Tracker](https://publiclawtracker.com/bills/119-hr-5371), I had to go past the short AI summary and open the official summary to find the money.

It’s easy enough to do a search for “500,000” once somebody’s told you there’s half a million dollars missing. There’s that advantage I gave the parent again.

So I’d like to be able to ask the software a slightly unusual question about its report.

*Which sections of the bill didn’t you account for?*

For every section, show me where it went in the report. If the software couldn’t find the statute being amended, say so. Let me download the version it read and run the comparison myself. When somebody points out that it missed a remedy halfway down the page, keep the correction with the report and send it to everyone who got the first copy.

Let’s go back to the Lantern Party. On Friday afternoon Vale sends the reporter a transaction disclosure showing she sold her entire interest in Switchyard in March, before the bill was introduced. The reporter checks the filing. It was available on Thursday night. The auditor missed it.

The sale doesn’t change a dollar in the table. I still owe the reporter an answer about what I asked my lobbyist to do. I’d still like to hear Vale’s explanation for excluding the January deliveries. And if the reporter called Vale a current shareholder, the reporter owes her a correction distributed to everybody who got the original story.

How many of those corrections will the software send if the person paying for it is running against Vale?

## What happens on Wednesday

[Eric Avis, Claudio Ferraz and Frederico Finan](https://www.nber.org/papers/w22443) studied a Brazilian program that randomly selected municipalities for audits of how they spent federal money. They found that a prior audit reduced subsequent corruption by 8 percent. Human beings did those audits. What interests me is the effect on the *next* decision.

Imagine running the Lantern Party vote again. This time, before the vote, every affected superintendent gets the two versions of the bill, the table above and a link to the refund clause in one of my contracts. It takes one member of the House to stand up and ask me about the million dollars. Even if the member is wrong, I can pull out the contract and show them where.

Now go back to Wednesday afternoon. I own the generator company. I’m sitting in a congressional office asking a staffer to change one word. We both know what’s going to be in the superintendents’ inboxes on Friday.

How much is that word worth to me now?
