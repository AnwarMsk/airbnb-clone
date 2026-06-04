const verifiedList = [
  "photo-1615874959474-d609969a20ed",
  "photo-1560184897-502a475f7a0d",
  "photo-1591088398332-8a7791972843",
  "photo-1554009975-d74653b879f1",
  "photo-1587654780291-39c9404d746b",
  "photo-1513519245088-0e12902e5a38",
  "photo-1590490360182-c33d57733427",
  "photo-1566665797739-1674de7a421a",
  "photo-1596394516093-501ba68a0ba6",
  "photo-1568605114967-8130f3a36994",
  "photo-1570129477492-45c003edd2be",
  "photo-1554995207-c18c203602cb",
  "photo-1513584684374-8bab748fbf90",
  "photo-1512917774080-9991f1c4c750",
  "photo-1600585154340-be6161a56a0c",
  "photo-1600596542815-ffad4c1539a9",
  "photo-1600607687939-ce8a6c25118c",
  "photo-1600210492486-724fe5c67fb0",
  "photo-1600573472591-ee6b68d14c68",
  "photo-1507525428034-b723cf961d3e",
  "photo-1520250497591-112f2f40a3f4",
  "photo-1504280390367-361c6d9f38f4",
  "photo-1470770841072-f978cf4d019e",
  "photo-1566073771259-6a8506099945",
  "photo-1582719508461-905c673771fd",
  "photo-1576013551627-0cc20b96c2a7",
  "photo-1564013799919-ab600027ffc6",
  "photo-1584622650111-993a426fbf0a",
  "photo-1500076656116-558758c991c1",
  "photo-1464822759023-fed622ff2c3b",
  "photo-1513694203232-719a280e022f",
  "photo-1473448912268-2022ce9509d8",
  "photo-1502784444187-359ac186c5bb",
  "photo-1551882547-ff40c63fe5fa",
  "photo-1482862549707-f63cb32c5fd9",
  "photo-1544644181-1484b3fdfc62",
  "photo-1567899378494-47b22a2ae96a",
  "photo-1454496522488-7a8e488e8606",
  "photo-1559136555-9303baea8ebd",
  "photo-1512918728675-ed5a9ecdebfd",
  "photo-1522708323590-d24dbb6b0267",
  "photo-1505693416388-ac5ce068fe85",
  "photo-1585412727339-54e4bae3bbf9",
  "photo-1616594039964-ae9021a400a0",
  "photo-1616486338812-3dadae4b4ace",
  "photo-1616046229478-9901c5536a45",
  "photo-1618219908412-a29a1bb7b86e",
  "photo-1586023492125-27b2c045efd7",
  "photo-1505691938895-1758d7feb511",
  "photo-1583847268964-b28dc8f51f92",
  "photo-1540518614846-7eded433c457",
  "photo-1560448204-e02f11c3d0e2",
  "photo-1552321554-5fefe8c9ef14",
  "photo-1595428774223-ef52624120d2",
  "photo-1594897030264-ab7d87efc473",
  "photo-1600607687920-4e2a09cf159d",
  "photo-1600566753376-12c8ab7fb75b",
  "photo-1600566752355-35792bedcfea",
  "photo-1600121848594-d8644e57abab",
  "photo-1600210491892-03d54c0aaf87",
  "photo-1600566753190-17f0baa2a6c3",
  "photo-1600585154526-990dced4db0d",
  "photo-1600607687644-c7171b42498f",
  "photo-1600607688066-890987f18a86",
  "photo-1603006905003-be475563bc59",
  "photo-1615529182904-14819c35db37",
  "photo-1615876234886-fd9a39fda97f",
  "photo-1616486029423-aaa4789e8c9a",
  "photo-1617098900591-3f90928e8c54",
  "photo-1618219944342-824e40a13285",
  "photo-1618221195710-dd6b41faaea6",
  "photo-1618221381711-42ca8ab6e908",
  "photo-1631679706909-1844bbd07221",
  "photo-1631049307264-da0ec9d70304",
  "photo-1616486788371-62d930495c44",
  "photo-1600585154363-67eb9e2e2099",
  "photo-1582719478250-c89cae4dc85b",
  "photo-1598928636135-d146006ff4be",
  "photo-1484154218962-a197022b5858",
  "photo-1524758631624-e2822e304c36",
  "photo-1507089947368-19c1da9775ae",
  "photo-1538688525198-9b88f6f53126",
  "photo-1560185007-c5ca9d2c014d",
  "photo-1556911220-e15b29be8c8f",
  "photo-1556912173-3bb406ef7e77",
  "photo-1556909114-f6e7ad7d3136",
  "photo-1556912172-45b7abe8b7e1",
  "photo-1493809842364-78817add7ffb",
  "photo-1494526585095-c41746248156",
  "photo-1499955085172-a104c9463ece",
  "photo-1486406146926-c627a92ad1ab",
  "photo-1430285561322-7808604715df",
  "photo-1464890100898-a385f744067f",
  "photo-1416339306562-f3d12fefd36f",
  "photo-1512915922686-57c11dde9b6b",
  "photo-1592595896551-12b371d546d5",
  "photo-1593696140826-c58b021acf8b",
  "photo-1595526114035-0d45ed16cfbf",
  "photo-1595928642581-f50f4f3453a5",
  "photo-1597072689227-8882273e8f6a",
  "photo-1531971589569-0d9370cbe1e5",
  "photo-1522771739844-6a9f6d5f14af",
  "photo-1472224371017-08207f84aaae",
  "photo-1582268611958-ebfd161ef9cf",
  "photo-1523531294919-4bcd7c65e216",
  "photo-1539650116574-8efeb43e2750",
  "photo-1513635269975-59663e0ac1ad",
  "photo-1499793983690-e29da59ef1c2",
  "photo-1570077188670-e3a8d69ac5ff",
  "photo-1540555700478-4be289fbecef",
  "photo-1504609773096-104ff2c73ba4",
  "photo-1613977257363-707ba9348227",
  "photo-1537996194471-e657df975ab4",
  "photo-1502672260266-1c1ef2d93688",
  "photo-1493976040374-85c8e12f0c0e",
  "photo-1499856871958-5b9627545d1a",
  "photo-1552832230-c0197dd311b5",
  "photo-1580587771525-78b9dba3b914",
  "photo-1483729558449-99ef09a8c325",
  "photo-1503899036084-c55cdd92da26",
  "photo-1510798831971-661eb04b3739",
  "photo-1548777123-e216912df7d8",
  "photo-1519046904884-53103b34b206",
  "photo-1528127269322-539801943592",
  "photo-1562207520-19c0ebd8264f",
  "photo-1483168527879-c66136b56105",
  "photo-1498855926480-d98e83099315",
  "photo-1542601906990-b4d3fb778b09",
  "photo-1544816155-12df9643f363",
  "photo-1518156677180-95a2893f3e9f"
];

// Target 25 cover photos
const coverPhotos = [
  "photo-1512917774080-9991f1c4c750", // Malibu
  "photo-1507525428034-b723cf961d3e", // Maui
  "photo-1570077188670-e3a8d69ac5ff", // Santorini
  "photo-1540555700478-4be289fbecef", // Ibiza
  "photo-1504609773096-104ff2c73ba4", // Tulum
  "photo-1518156677180-95a2893f3e9f", // Reykjavik (winter cabin verified!)
  "photo-1613977257363-707ba9348227", // Sydney
  "photo-1537996194471-e657df975ab4", // Bali
  "photo-1502672260266-1c1ef2d93688", // Miami
  "photo-1493976040374-85c8e12f0c0e", // Kyoto
  "photo-1499856871958-5b9627545d1a", // Paris
  "photo-1552832230-c0197dd311b5", // Rome
  "photo-1580587771525-78b9dba3b914", // Cape Town
  "photo-1483729558449-99ef09a8c325", // Rio
  "photo-1503899036084-c55cdd92da26", // Tokyo
  "photo-1510798831971-661eb04b3739", // Vancouver
  "photo-1548777123-e216912df7d8", // French Alps
  "photo-1519046904884-53103b34b206", // Costa Rica
  "photo-1502784444187-359ac186c5bb", // Swiss Alps
  "photo-1582268611958-ebfd161ef9cf", // Phuket
  "photo-1523531294919-4bcd7c65e216", // Barcelona
  "photo-1539650116574-8efeb43e2750", // Cairo
  "photo-1470770841072-f978cf4d019e", // Queenstown
  "photo-1528127269322-539801943592", // Lisbon (Lisbon building verified!)
  "photo-1513635269975-59663e0ac1ad"  // London
];

// Let's filter out the covers and build exactly 100 unique interior photos
const coverSet = new Set(coverPhotos);
const interiors = verifiedList.filter(id => !coverSet.has(id));

// De-duplicate interiors
const uniqueInteriors = Array.from(new Set(interiors));

console.log("Verified cover count:", coverPhotos.length);
console.log("Verified unique interior count:", uniqueInteriors.length);

if (uniqueInteriors.length >= 100) {
  const finalInteriors = uniqueInteriors.slice(0, 100);
  console.log("SUCCESS: We have 100 unique interior images!");
  console.log("Checking overlap:", coverPhotos.some(c => finalInteriors.includes(c)) ? "FAIL (Overlap)" : "PASS (No Overlap)");
  
  // Let's print out the list formatted nicely
  console.log("Final 100 Interior Photos JSON:");
  console.log(JSON.stringify(finalInteriors));
} else {
  console.log("FAIL: We only have", uniqueInteriors.length, "unique interior photos. We need to add more verified candidates.");
}
