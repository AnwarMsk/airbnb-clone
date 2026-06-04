async function debugUnsplash() {
  const url = "https://unsplash.com/s/photos/interior-design";
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      }
    });
    console.log("Status:", res.status);
    const html = await res.text();
    console.log("HTML length:", html.length);
    
    // Look for any mention of images.unsplash.com or photo-
    const indexUnsplash = html.indexOf("images.unsplash.com");
    console.log("Index of images.unsplash.com:", indexUnsplash);
    if (indexUnsplash !== -1) {
      console.log("Snippet:", html.substring(indexUnsplash, indexUnsplash + 200));
    }
  } catch (err) {
    console.error(err);
  }
}
debugUnsplash();
