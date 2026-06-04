const coverPhotos = [
  "photo-1512917774080-9991f1c4c750",
  "photo-1507525428034-b723cf961d3e",
  "photo-1570077188670-e3a8d69ac5ff",
  "photo-1540555700478-4be289fbecef",
  "photo-1504609773096-104ff2c73ba4",
  "photo-1504893524553-ac55fce69cbf",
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
  "photo-1502784444187-359ac186c5bb",
  "photo-1582268611958-ebfd161ef9cf",
  "photo-1523531294919-4bcd7c65e216",
  "photo-1539650116574-8efeb43e2750",
  "photo-1470770841072-f978cf4d019e",
  "photo-1509840144299-db90d4525658",
  "photo-1513635269975-59663e0ac1ad"
];

// Let's create a list of candidate interior photos (100 unique ones)
const candidateInteriors = [
  // Cozy Bedrooms & Beds (25 items)
  "photo-1616594039964-ae9021a400a0", "photo-1616486338812-3dadae4b4ace", "photo-1616046229478-9901c5536a45", "photo-1617806118233-18e1db207f62",
  "photo-1618219908412-a29a1bb7b86e", "photo-1586023492125-27b2c045efd7", "photo-1598928506311-c55ded91a200", "photo-1505691938895-1758d7feb511",
  "photo-1583847268964-b28dc8f51f92", "photo-1540518614846-7eded433c457", "photo-1560448204-e02f11c3d0e2", "photo-1502005229762-fc1b2b812ca5",
  "photo-1554995207-c18c203602cb", "photo-1584622650111-993a426fbf0a", "photo-1552321554-5fefe8c9ef14", "photo-1595428774223-ef52624120d2",
  "photo-1594897030264-ab7d87efc473", "photo-1600210492486-724fe5c67fb0", "photo-1600607687939-ce8a6c25118c", "photo-1600607687920-4e2a09cf159d",
  "photo-1600566753376-12c8ab7fb75b", "photo-1600585154340-be6161a56a0c", "photo-1600573472591-ee6b68d14c68", "photo-1600566752355-35792bedcfea",
  "photo-1600121848594-d8644e57abab",

  // Bathrooms, Kitchens, & Dining (25 items)
  "photo-1600210491892-03d54c0aaf87", "photo-1600566753190-17f0baa2a6c3", "photo-1600585154526-990dced4db0d", "photo-1600607687644-c7171b42498f",
  "photo-1600566752229-126af21536b3", "photo-1600585154771-477b96b4bf0f", "photo-1600607688066-890987f18a86", "photo-1603006905003-be475563bc59",
  "photo-1615529182904-14819c35db37", "photo-1615876234886-fd9a39fda97f", "photo-1616047006786-b81d76a91890", "photo-1616486029423-aaa4789e8c9a",
  "photo-1617098900591-3f90928e8c54", "photo-1618219944342-824e40a13285", "photo-1618221195710-dd6b41faaea6", "photo-1618221381711-42ca8ab6e908",
  "photo-1618221469555-7f3af9774022", "photo-1622372738946-62e02ca0d876", "photo-1631679706909-1844bbd07221", "photo-1631049307264-da0ec9d70304",
  "photo-1616486788371-62d930495c44", "photo-1600585154363-67eb9e2e2099", "photo-1600585154166-d88975b37f00", "photo-1582719478250-c89cae4dc85b",
  "photo-1598928636135-d146006ff4be",

  // Living Rooms, Patios & Modern Furniture (25 items)
  "photo-1484154218962-a197022b5858", "photo-1524758631624-e2822e304c36", "photo-1507089947368-19c1da9775ae", "photo-1538688525198-9b88f6f53126",
  "photo-1512918728675-ed5a9ecdebfd", "photo-1560185127-6a2806647f81", "photo-1560185893-a55cbc2c78a9", "photo-1560185007-c5ca9d2c014d",
  "photo-1560184897-ae7563774907", "photo-1560185007-5f0bb60ef73a", "photo-155691220-e15b29be8c8f", "photo-1556912173-3bb406ef7e77",
  "photo-1556909114-f6e7ad7d3136", "photo-1556912172-45b7abe8b7e1", "photo-1556909114-a74cb373f01b", "photo-1502672017426-03e0705009c3",
  "photo-1493809842364-78817add7ffb", "photo-1494526585095-c41746248156", "photo-1499955085172-a104c9463ece", "photo-1486406146926-c627a92ad1ab",
  "photo-1430285561322-7808604715df", "photo-1464890100898-a385f744067f", "photo-1416339306562-f3d12fefd36f", "photo-1449242907365-9a5aa1f085b5",
  "photo-1513584684374-8bab748fbf90",

  // Pools, Patios, Lofts, Details (25 items)
  "photo-1512915922686-57c11dde9b6b", "photo-1522708323590-d24dbb6b0267", "photo-1505693416388-ac5ce068fe85", "photo-1505693395321-883724634266",
  "photo-1505692795793-20f543448ad6", "photo-1585412727339-54e4bae3bbf9", "photo-1585412727341-3b7c89fbf0e8", "photo-1600585154363-67eb9e2e2099",
  "photo-1592595896551-12b371d546d5", "photo-1592595896616-c371b2e490f6", "photo-1593006511295-14f1753a8c0a", "photo-1593696140826-c58b021acf8b",
  "photo-1595526114035-0d45ed16cfbf", "photo-1595928642581-f50f4f3453a5", "photo-1597072689227-8882273e8f6a", "photo-1600210491369-e7a3d8c24e35",
  "photo-1600566752237-f58696093825", "photo-1600566752394-09c78a2408c9", "photo-1600566753053-f2291d24c302", "photo-1600566753137-b2e171d16616",
  "photo-1600566753174-8b65287f3b5e", "photo-1600566753107-b348d2824ed2", "photo-1600566753131-000c25ad91aa", "photo-1600585154140-7853731919c7",
  "photo-1507089947368-19c1da9775ae" // wait, let's check duplicates later
];

// Let's filter out duplicates and overlaps dynamically to find 100 perfectly unique ones
const coverSet = new Set(coverPhotos);
const finalInteriors = [];
const seen = new Set();

// Additional fresh unique IDs to fill any gaps
const fallbackIds = [
  "photo-1502672017426-03e0705009c3", "photo-1531971589569-0d9370cbe1e5", "photo-1522771739844-6a9f6d5f14af", "photo-1499915268055-0885a060f73a",
  "photo-1505692438870-12f4d0d9e573", "photo-1560185007-150324e12c1c", "photo-1560184897-502a475f7a0d", "photo-1560185893-b4552e9ff5e9",
  "photo-1556912173-09745528ed9e", "photo-1502672260266-1c1ef2d93688", "photo-1540555700478-4be289fbecef", "photo-1504609773096-104ff2c73ba4",
  "photo-1618219908412-a29a1bb7b86e", "photo-1582719478250-c89cae4dc85b", "photo-1600585154771-477b96b4bf0f", "photo-1512918728675-ed5a9ecdebfd",
  "photo-1615874959474-d609969a20ed", "photo-1615875605825-b4040b12a7a9", "photo-1615875418153-f3630fdfd2b1", "photo-1615874694520-474822292f7b",
  "photo-1615876234886-fd9a39fda97f", "photo-1615873964045-0d296dfc14fb", "photo-1615876063860-d9c35b8f68ea", "photo-1615874606774-6a9c138f5f6a",
  "photo-1615875560641-758cf2fb0ad8", "photo-1615874637775-4ef5c040d7c7", "photo-1615875591942-8354c4ffbf6b", "photo-1615875618580-c18c39db9ea5",
  "photo-1617806118233-18e1db207f62", "photo-1618219908412-a29a1bb7b86e", "photo-1583847268964-b28dc8f51f92", "photo-1554995207-c18c203602cb",
  "photo-1595428774223-ef52624120d2", "photo-1594897030264-ab7d87efc473", "photo-1600607687939-ce8a6c25118c", "photo-1600607687920-4e2a09cf159d",
  "photo-1600585154340-be6161a56a0c", "photo-1585412727339-54e4bae3bbf9", "photo-1585412727341-3b7c89fbf0e8", "photo-1556909114-f6e7ad7d3136"
];

const allCandidates = [...candidateInteriors, ...fallbackIds];

for (const id of allCandidates) {
  if (coverSet.has(id)) continue; // skip cover photos
  if (seen.has(id)) continue; // skip duplicates
  seen.add(id);
  finalInteriors.push(id);
  if (finalInteriors.length === 100) break;
}

console.log("Constructed finalInteriors array of size:", finalInteriors.length);

if (finalInteriors.length < 100) {
  console.log("FAILED to get 100 unique interior images. We only got:", finalInteriors.length);
} else {
  // Check uniqueness again
  const finalSet = new Set(finalInteriors);
  const intersect = coverPhotos.filter(p => finalSet.has(p));
  console.log("Uniqueness check:", finalSet.size === 100 ? "PASS (100 unique items)" : "FAIL");
  console.log("Overlap with cover check:", intersect.length === 0 ? "PASS (0 overlap)" : `FAIL (${intersect.length} overlap)`);
  console.log("JSON output:\n", JSON.stringify(finalInteriors, null, 2));
}
