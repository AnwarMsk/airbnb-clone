const candidates = [
  "photo-1591088398332-8a7791972843",
  "photo-1544207240-8f1025eb7aeb",
  "photo-1554009975-d74653b879f1",
  "photo-1588880331179-bc9b93a8c55f",
  "photo-1587654780291-39c9404d746b",
  "photo-1512914890251-2e97a9d049a2",
  "photo-1527030280862-64139fbe04ca",
  "photo-1513519245088-0e12902e5a38",
  "photo-1590490360182-c33d57733427",
  "photo-1566665797739-1674de7a421a",
  "photo-1596394516093-501ba68a0ba6"
];

async function testCandidates() {
  const verified = [];
  console.log(`Testing ${candidates.length} candidate IDs...`);
  
  for (const id of candidates) {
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
  
  console.log(`Verified ${verified.length} unique working IDs.`);
  console.log(JSON.stringify(verified, null, 2));
}

testCandidates();
