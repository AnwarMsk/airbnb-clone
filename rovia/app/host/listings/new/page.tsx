"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const categoriesList = [
  "Beachfront",
  "Cabins",
  "Trending",
  "Amazing Pools",
  "Mansions",
  "Countryside",
  "Skiing",
  "Boats"
];

const amenitiesList = [
  "Private infinity pool",
  "Fast Wi-Fi (500 Mbps)",
  "Chef's kitchen",
  "Free parking on premises",
  "Central air conditioning",
  "Beachfront access",
  "Ocean view",
  "Hot tub",
  "Gym",
  "City view",
  "Backyard",
  "BBQ grill"
];

const curatedPhotosByCategory: Record<string, string[]> = {
  Beachfront: [
    "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80"
  ],
  Cabins: [
    "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=800&q=80"
  ],
  Trending: [
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80"
  ],
  "Amazing Pools": [
    "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80"
  ],
  Mansions: [
    "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80"
  ],
  Countryside: [
    "https://images.unsplash.com/photo-1500076656116-558758c991c1?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=800&q=80"
  ],
  Skiing: [
    "https://images.unsplash.com/photo-1502784444187-359ac186c5bb?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1482862549707-f63cb32c5fd9?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=800&q=80"
  ],
  Boats: [
    "https://images.unsplash.com/photo-1567899378494-47b22a2ae96a?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1505262890022-02914d5a6955?auto=format&fit=crop&w=800&q=80",
    "https://images.unsplash.com/photo-1559136555-9303baea8ebd?auto=format&fit=crop&w=800&q=80"
  ]
};

export default function NewListingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Beachfront",
    location: {
      address: "",
      city: "",
      state: "",
      country: "United States"
    },
    capacity: {
      guests: 2,
      bedrooms: 1,
      beds: 1,
      baths: 1
    },
    price: "150" as string | number,
    imageUrls: [] as string[],
    amenities: [] as string[]
  });

  const validateStep = () => {
    setError("");
    if (step === 1) {
      if (!formData.title.trim()) return "Title is required.";
      if (!formData.description.trim()) return "Description is required.";
      if (formData.title.length < 5) return "Title must be at least 5 characters.";
      if (formData.description.length < 20) return "Description must be at least 20 characters.";
    }
    if (step === 2) {
      if (!formData.location.address.trim()) return "Address is required.";
      if (!formData.location.city.trim()) return "City is required.";
      if (!formData.location.state.trim()) return "State/Region is required.";
      if (!formData.location.country.trim()) return "Country is required.";
    }
    if (step === 3) {
      if (formData.capacity.guests < 1) return "Guests capacity must be at least 1.";
      if (formData.capacity.bedrooms < 0) return "Bedrooms count cannot be negative.";
      if (formData.capacity.beds < 1) return "Beds count must be at least 1.";
      if (formData.capacity.baths < 0.5) return "Bathrooms count must be at least 0.5.";
    }
    if (step === 4) {
      const priceNum = Number(formData.price);
      if (isNaN(priceNum) || priceNum <= 0) return "Nightly price must be a positive number.";
      if (formData.imageUrls.length === 0 || !formData.imageUrls[0]?.trim()) {
        return "At least one property photo is required.";
      }
    }
    return "";
  };

  const handleNext = () => {
    const validationError = validateStep();
    if (validationError) {
      setError(validationError);
      return;
    }
    setStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setError("");
    setStep((prev) => prev - 1);
  };

  const handleAmenityToggle = (amenity: string) => {
    setFormData((prev) => {
      const active = prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity];
      return { ...prev, amenities: active };
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      // Limit to 3MB per file
      if (file.size > 3 * 1024 * 1024) {
        setError("Each image file must be smaller than 3MB.");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setFormData((prev) => {
          if (prev.imageUrls.includes(base64String)) return prev;
          return {
            ...prev,
            imageUrls: [...prev.imageUrls, base64String]
          };
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateStep();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const payload = {
        ...formData,
        price: Number(formData.price)
      };

      const res = await fetch("/api/host/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create listing.");
      }

      router.push("/host/listings");
      router.refresh();
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while creating properties.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto pb-stack-xl">
      {/* Wizard Header & Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <div>
            <Link href="/host/listings" className="text-on-surface-variant font-label-sm text-label-sm hover:underline flex items-center gap-1.5 mb-2">
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Back to Listings
            </Link>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">List Your Space</h1>
          </div>
          <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">
            Step {step} of 4
          </span>
        </div>
        
        {/* Progress Bar Track */}
        <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          ></div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-error-container text-on-error-container rounded-xl text-sm font-semibold border border-error/20 flex items-center gap-2 animate-in fade-in">
          <span className="material-symbols-outlined text-xl">warning</span>
          <span>{error}</span>
        </div>
      )}

      {/* Steps Content */}
      <form onSubmit={handleSubmit} className="bg-surface-container-lowest rounded-3xl p-6 md:p-8 border border-surface-container shadow-soft">
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-1">Tell us about your property</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-6">Describe the unique features of your vacation stay.</p>
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="font-label-sm text-label-sm text-on-surface font-bold uppercase tracking-wider">Property Title</label>
              <input 
                type="text" 
                placeholder="e.g. Modern Beachfront Villa in Malibu" 
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-surface-container-low border-none focus:ring-1 focus:ring-primary focus:bg-surface text-body-md text-on-surface"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-label-sm text-label-sm text-on-surface font-bold uppercase tracking-wider">Description</label>
              <textarea 
                placeholder="Share what makes your stay special, details on layout, rooms, location..." 
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={5}
                className="w-full px-4 py-3 rounded-xl bg-surface-container-low border-none focus:ring-1 focus:ring-primary focus:bg-surface text-body-md text-on-surface resize-none leading-relaxed"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-label-sm text-label-sm text-on-surface font-bold uppercase tracking-wider">Category</label>
              <p className="font-body-sm text-xs text-on-surface-variant mb-1">Select the primary tab category this property will appear in.</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {categoriesList.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFormData({ ...formData, category: cat })}
                    className={`py-3 px-2 rounded-xl border text-center text-xs font-label-md transition-all cursor-pointer ${
                      formData.category === cat
                        ? "bg-primary/10 text-primary border-primary font-bold"
                        : "bg-surface-container-low text-on-surface-variant border-surface-container hover:bg-surface-container"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-1">Where is it located?</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-6">Enter the property address. Users will only see this exact address after booking.</p>
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-label-sm text-label-sm text-on-surface font-bold uppercase tracking-wider">Street Address</label>
              <input 
                type="text" 
                placeholder="e.g. 123 Ocean Boulevard" 
                value={formData.location.address}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  location: { ...formData.location, address: e.target.value } 
                })}
                className="w-full px-4 py-3 rounded-xl bg-surface-container-low border-none focus:ring-1 focus:ring-primary focus:bg-surface text-body-md text-on-surface"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="font-label-sm text-label-sm text-on-surface font-bold uppercase tracking-wider">City</label>
                <input 
                  type="text" 
                  placeholder="e.g. Malibu" 
                  value={formData.location.city}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    location: { ...formData.location, city: e.target.value } 
                  })}
                  className="w-full px-4 py-3 rounded-xl bg-surface-container-low border-none focus:ring-1 focus:ring-primary focus:bg-surface text-body-md text-on-surface"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="font-label-sm text-label-sm text-on-surface font-bold uppercase tracking-wider">State / Region</label>
                <input 
                  type="text" 
                  placeholder="e.g. CA" 
                  value={formData.location.state}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    location: { ...formData.location, state: e.target.value } 
                  })}
                  className="w-full px-4 py-3 rounded-xl bg-surface-container-low border-none focus:ring-1 focus:ring-primary focus:bg-surface text-body-md text-on-surface"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-label-sm text-label-sm text-on-surface font-bold uppercase tracking-wider">Country</label>
              <input 
                type="text" 
                placeholder="e.g. United States" 
                value={formData.location.country}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  location: { ...formData.location, country: e.target.value } 
                })}
                className="w-full px-4 py-3 rounded-xl bg-surface-container-low border-none focus:ring-1 focus:ring-primary focus:bg-surface text-body-md text-on-surface"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-1">Capacity & Amenities</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-6">Describe how many guests your space accommodates and what services you offer.</p>
            </div>

            {/* Capacity Controls */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="flex flex-col gap-2">
                <label className="font-label-sm text-label-sm text-on-surface font-bold uppercase tracking-wider">Guests Limit</label>
                <input 
                  type="number" 
                  min="1"
                  value={formData.capacity.guests}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    capacity: { ...formData.capacity, guests: parseInt(e.target.value, 10) } 
                  })}
                  className="w-full px-4 py-3 rounded-xl bg-surface-container-low border-none focus:ring-1 focus:ring-primary focus:bg-surface text-body-md text-on-surface font-semibold"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-label-sm text-label-sm text-on-surface font-bold uppercase tracking-wider">Bedrooms</label>
                <input 
                  type="number" 
                  min="0"
                  value={formData.capacity.bedrooms}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    capacity: { ...formData.capacity, bedrooms: parseInt(e.target.value, 10) } 
                  })}
                  className="w-full px-4 py-3 rounded-xl bg-surface-container-low border-none focus:ring-1 focus:ring-primary focus:bg-surface text-body-md text-on-surface font-semibold"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-label-sm text-label-sm text-on-surface font-bold uppercase tracking-wider">Beds</label>
                <input 
                  type="number" 
                  min="1"
                  value={formData.capacity.beds}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    capacity: { ...formData.capacity, beds: parseInt(e.target.value, 10) } 
                  })}
                  className="w-full px-4 py-3 rounded-xl bg-surface-container-low border-none focus:ring-1 focus:ring-primary focus:bg-surface text-body-md text-on-surface font-semibold"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="font-label-sm text-label-sm text-on-surface font-bold uppercase tracking-wider">Bathrooms</label>
                <input 
                  type="number" 
                  min="0.5"
                  step="0.5"
                  value={formData.capacity.baths}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    capacity: { ...formData.capacity, baths: parseFloat(e.target.value) } 
                  })}
                  className="w-full px-4 py-3 rounded-xl bg-surface-container-low border-none focus:ring-1 focus:ring-primary focus:bg-surface text-body-md text-on-surface font-semibold"
                />
              </div>
            </div>

            {/* Amenities Grid */}
            <div className="flex flex-col gap-2 pt-2">
              <label className="font-label-sm text-label-sm text-on-surface font-bold uppercase tracking-wider">Amenities Included</label>
              <p className="font-body-sm text-xs text-on-surface-variant mb-2">Check all items your stay features.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {amenitiesList.map((amenity) => {
                  const isChecked = formData.amenities.includes(amenity);
                  return (
                    <div 
                      key={amenity}
                      onClick={() => handleAmenityToggle(amenity)}
                      className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                        isChecked 
                          ? "bg-primary/5 border-primary text-primary font-bold" 
                          : "bg-surface-container-low border-surface-container text-on-surface-variant hover:bg-surface-container"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {isChecked ? "check_box" : "check_box_outline_blank"}
                      </span>
                      <span className="text-sm font-label-md">{amenity}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-1">Pricing & Media</h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-6">Set your base nightly rate and add photos showing the property interior or exterior.</p>
            </div>

            <div className="flex flex-col gap-2">
              <label className="font-label-sm text-label-sm text-on-surface font-bold uppercase tracking-wider">Nightly Base Rate</label>
              <p className="font-body-sm text-xs text-on-surface-variant mb-1">Set the rate guests pay per night.</p>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-body-lg text-body-lg text-on-surface-variant font-bold">$</span>
                <input 
                  type="number" 
                  min="10"
                  value={formData.price}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "") {
                      setFormData({ ...formData, price: "" });
                    } else {
                      const cleaned = val.replace(/^0+(?=\d)/, "");
                      setFormData({ ...formData, price: cleaned });
                    }
                  }}
                  className="w-full pl-8 pr-4 py-3.5 rounded-xl bg-surface-container-low border-none focus:ring-1 focus:ring-primary focus:bg-surface text-lg font-bold text-on-surface"
                />
              </div>
            </div>

            <hr className="border-surface-container"/>

            {/* Premium Interactive Photo Uploader Section */}
            <div className="flex flex-col gap-4">
              <div>
                <label className="font-label-sm text-label-sm text-on-surface font-bold uppercase tracking-wider">Property Photos</label>
                <p className="font-body-sm text-xs text-on-surface-variant mt-1 leading-relaxed">
                  Upload photos from your computer, paste manual image links, or click suggested professional Unsplash photos matching your listing category.
                </p>
              </div>

              {/* Photo Preview & Upload Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-2">
                {formData.imageUrls.map((url, idx) => (
                  <div key={idx} className="relative aspect-video rounded-xl overflow-hidden border border-outline-variant bg-surface-container-low group">
                    <img src={url} alt={`Listing photo ${idx + 1}`} className="object-cover w-full h-full" />
                    <button
                      type="button"
                      onClick={() => {
                        setFormData((prev) => ({
                          ...prev,
                          imageUrls: prev.imageUrls.filter((_, i) => i !== idx)
                        }));
                      }}
                      className="absolute top-2 right-2 bg-black/60 hover:bg-black text-white p-1.5 rounded-full opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer shadow-soft"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                    {idx === 0 && (
                      <span className="absolute bottom-2 left-2 bg-primary text-on-primary text-[10px] font-bold py-1 px-2 rounded-full uppercase tracking-wider shadow-soft">
                        Cover
                      </span>
                    )}
                  </div>
                ))}
                
                {/* File Upload Box */}
                <label 
                  htmlFor="photo-file-upload" 
                  className="aspect-video rounded-xl border-2 border-dashed border-outline-variant hover:border-primary bg-surface-container-low hover:bg-surface-container-lowest transition-all flex flex-col items-center justify-center cursor-pointer text-on-surface-variant hover:text-primary gap-1 shadow-sm"
                >
                  <span className="material-symbols-outlined text-[28px]">add_a_photo</span>
                  <span className="text-[11px] font-bold">Upload Local</span>
                  <input 
                    type="file" 
                    id="photo-file-upload" 
                    multiple 
                    accept="image/*" 
                    onChange={handleFileUpload} 
                    className="hidden" 
                  />
                </label>
              </div>

              {/* Curated Unsplash Recommendations Grid */}
              {curatedPhotosByCategory[formData.category] && (
                <div className="mt-4 bg-surface-container-low/40 p-4 rounded-2xl border border-surface-container">
                  <label className="font-label-sm text-[11px] text-on-surface font-bold uppercase tracking-wider block mb-1">
                    Suggested Professional Photos
                  </label>
                  <p className="font-body-sm text-[11px] text-on-surface-variant mb-3 leading-relaxed">
                    Click to add or remove high-res photos tailored for your &ldquo;{formData.category}&rdquo; property:
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {curatedPhotosByCategory[formData.category].map((url, idx) => {
                      const isAlreadyAdded = formData.imageUrls.includes(url);
                      return (
                        <div 
                          key={idx}
                          onClick={() => {
                            if (isAlreadyAdded) {
                              setFormData((prev) => ({
                                ...prev,
                                imageUrls: prev.imageUrls.filter((img) => img !== url)
                              }));
                            } else {
                              setFormData((prev) => ({
                                ...prev,
                                imageUrls: [...prev.imageUrls, url]
                              }));
                            }
                          }}
                          className={`relative aspect-video rounded-xl overflow-hidden cursor-pointer border-2 transition-all hover:scale-[1.02] active:scale-[0.98] ${
                            isAlreadyAdded ? "border-primary shadow-soft" : "border-transparent opacity-85 hover:opacity-100"
                          }`}
                        >
                          <img src={url} alt={`Curated ${formData.category} ${idx + 1}`} className="object-cover w-full h-full" />
                          {isAlreadyAdded && (
                            <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                              <span className="material-symbols-outlined text-primary text-[24px] font-bold bg-white rounded-full">check_circle</span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Manual URL Input */}
              <div className="flex gap-2 items-end mt-2">
                <div className="flex-grow flex flex-col gap-1.5">
                  <label className="font-label-sm text-[11px] text-on-surface-variant font-bold uppercase tracking-wider">
                    Or add a Custom Photo URL
                  </label>
                  <input
                    type="text"
                    id="manual-photo-url-input"
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full px-4 py-3 rounded-xl bg-surface-container-low border-none focus:ring-1 focus:ring-primary focus:bg-surface text-body-md text-on-surface shadow-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const input = document.getElementById("manual-photo-url-input") as HTMLInputElement;
                    if (input && input.value.trim()) {
                      const urlStr = input.value.trim();
                      if (!urlStr.startsWith("http://") && !urlStr.startsWith("https://")) {
                        setError("Custom URL must start with http:// or https://");
                        return;
                      }
                      setFormData((prev) => ({
                        ...prev,
                        imageUrls: [...prev.imageUrls, urlStr]
                      }));
                      input.value = "";
                    }
                  }}
                  className="px-5 py-3.5 bg-surface-container hover:bg-surface-container-high rounded-xl text-on-surface font-label-md text-sm cursor-pointer transition-colors shadow-sm"
                >
                  Add URL
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Wizard Navigation Footer */}
        <div className="mt-8 pt-6 border-t border-surface-container flex justify-between gap-4">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              disabled={isLoading}
              className="px-6 py-3 rounded-xl border border-outline text-on-surface font-label-md text-label-md hover:bg-surface-variant transition-colors min-w-[100px] cursor-pointer"
            >
              Back
            </button>
          ) : (
            <div></div> // empty spacer
          )}

          {step < 4 ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-6 py-3 bg-primary text-on-primary font-label-md text-label-md rounded-xl hover:bg-surface-tint shadow-sm min-w-[120px] cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>Continue</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={isLoading}
              className="px-8 py-3.5 bg-primary text-on-primary font-label-md text-label-md rounded-xl hover:bg-surface-tint disabled:opacity-50 transition-colors shadow-md min-w-[150px] cursor-pointer flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[20px]">done</span>
                  <span>Publish Listing</span>
                </>
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
