// Shared baseline economics. Prices include acquisition fees where applicable.
function refiningHeartEligible(tier,enchant){return (tier===7||tier===8)&&enchant===3;}
function refiningUnitCost(rawQty,rawPrice,lowerQty,lowerPrice,heartQty,heartPrice,rr,heartRR,station){return (rawQty*rawPrice+lowerQty*lowerPrice)*(1-rr)+heartQty*heartPrice*(1-heartRR)+station;}
function refiningShoppingQty(gross,net,perCraft){return Math.min(Math.ceil(gross),Math.max(Math.ceil(perCraft),Math.ceil(net*1.05)));}
function refiningFocus(tier,enchant,levels){return Math.max(1,Math.round([54,94,164,287,503,880,1539,2694,4714][tier+enchant-4]/2**((30*levels.reduce((a,b)=>a+b,0)+250*levels[tier-4])/10000)));}
