const candidates = [
  "photo-1615874959474-d609969a20ed",
  "photo-1615875605825-b4040b12a7a9",
  "photo-1615875418153-f3630fdfd2b1",
  "photo-1615874694520-474822292f7b",
  "photo-1615873964045-0d296dfc14fb",
  "photo-1615876063860-d9c35b8f68ea",
  "photo-1615874606774-6a9c138f5f6a",
  "photo-1615875560641-758cf2fb0ad8",
  "photo-1615874637775-4ef5c040d7c7",
  "photo-1615875591942-8354c4ffbf6b",
  "photo-1615875618580-c18c39db9ea5",
  "photo-1502672017426-03e0705009c3",
  "photo-1499915268055-0885a060f73a",
  "photo-1505692438870-12f4d0d9e573",
  "photo-1560185007-150324e12c1c",
  "photo-1560184897-502a475f7a0d",
  "photo-1560185893-b4552e9ff5e9",
  "photo-1556912173-09745528ed9e",
  
  // Extra potential architectural interior photos
  "photo-1540555700478-4be289fbecef",
  "photo-1582268611958-ebfd161ef9cf",
  "photo-1502672260266-1c1ef2d93688",
  "photo-1493976040374-85c8e12f0c0e",
  "photo-1552832230-c0197dd311b5",
  "photo-1580587771525-78b9dba3b914",
  "photo-1483729558449-99ef09a8c325",
  "photo-1503899036084-c55cdd92da26",
  "photo-1510798831971-661eb04b3739",
  "photo-1548777123-e216912df7d8",
  "photo-1519046904884-53103b34b206",
  "photo-1528127269322-539801943592",
  
  // Kitchen and bathroom candidates
  "photo-1556911220-e15b29be8c8f",
  "photo-1556912173-3bb406ef7e77",
  "photo-1556909114-f6e7ad7d3136",
  "photo-1556912172-45b7abe8b7e1",
  "photo-1505693416388-ac5ce068fe85",
  "photo-1522708323590-d24dbb6b0267",
  "photo-1507089947368-19c1da9775ae",
  "photo-1493809842364-78817add7ffb",
  "photo-1484154218962-a197022b5858"
];

async function testCandidates() {
  const verified = [];
  const seen = new Set();
  
  console.log(`Testing ${candidates.length} candidate IDs...`);
  
  for (const id of candidates) {
    if (seen.has(id)) continue;
    seen.add(id);
    
    const url = `https://images.unsplash.com/${id}?auto=format&fit=crop&w=10&q=10`;
    try {
      const res = await fetch(url, { method: "HEAD" });
      if (res.ok) {
        verified.push(id);
        console.log(`✅ OK: ${id}`);
      } else {
        console.log(`❌ 404: ${id}`);
      }
    } catch (err) {
      console.log(`❌ Error: ${id} (${err.message})`);
    }
  }
  
  console.log(`Verified ${verified.length} unique working IDs out of ${seen.size} unique candidates.`);
  console.log("Verified IDs array:\n", JSON.stringify(verified, null, 2));
}

testCandidates();
