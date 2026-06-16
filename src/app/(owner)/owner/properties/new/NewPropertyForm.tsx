"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createPropertyAction } from "@/actions/property.actions";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import toast from "react-hot-toast";

const AMENITY_OPTIONS = ["WiFi", "Food Included", "AC", "Laundry", "Parking", "Security", "Attached Bathroom", "TV", "Gym", "CCTV"];

interface Props {
  areas: { id: string; name: string }[];
}

export default function NewPropertyForm({ areas }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState("");

  const addImage = () => {
    const url = imageUrl.trim();
    if (url && !images.includes(url)) setImages((p) => [...p, url]);
    setImageUrl("");
  };
  const removeImage = (url: string) => setImages((p) => p.filter((i) => i !== url));

  const toggleAmenity = (a: string) =>
    setSelectedAmenities((prev) => prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    selectedAmenities.forEach((a) => fd.append("amenityNames", a));
    images.forEach((url) => fd.append("images", url));
    try {
      const result = await createPropertyAction(fd);
      if (!result.success) {
        toast.error(result.error ?? "Failed to create property");
        return;
      }
      toast.success("Property submitted for approval!");
      router.push("/owner/properties");
    } catch (err) {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <Input name="name" label="Property Name" placeholder="e.g. Green Valley PG" required />

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
        <textarea name="description" rows={3} required placeholder="Describe your property..."
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Type</label>
          <select name="type" required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100">
            <option value="HOSTEL">Hostel</option>
            <option value="PG">PG</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Gender</label>
          <select name="gender" required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100">
            <option value="BOYS">Boys</option>
            <option value="GIRLS">Girls</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Area</label>
        <select name="areaId" required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100">
          <option value="">Select area</option>
          {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </div>

      <Input name="address" label="Full Address" placeholder="Street, Area, Coimbatore" required />

      <div className="grid grid-cols-2 gap-4">
        <Input name="latitude" type="number" step="any" label="Latitude" placeholder="11.0168" required />
        <Input name="longitude" type="number" step="any" label="Longitude" placeholder="76.9558" required />
      </div>

      <Input name="distanceFromCollege" type="number" step="0.1" label="Distance from College (km)" placeholder="0.5" />

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Amenities</label>
        <div className="flex flex-wrap gap-2">
          {AMENITY_OPTIONS.map((a) => (
            <button key={a} type="button" onClick={() => toggleAmenity(a)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${selectedAmenities.includes(a) ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 text-gray-600 hover:border-blue-400 dark:border-gray-600 dark:text-gray-400"}`}>
              {a}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Images</label>
        <div className="flex gap-2">
          <input
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addImage())}
            placeholder="Paste image URL and press Add"
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
          />
          <button type="button" onClick={addImage} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">Add</button>
        </div>
        {images.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2">
            {images.map((url) => (
              <div key={url} className="relative">
                <img src={url} alt="" className="h-24 w-full rounded-lg object-cover" />
                <button type="button" onClick={() => removeImage(url)}
                  className="absolute right-1 top-1 rounded-full bg-red-500 px-1.5 text-xs text-white hover:bg-red-600">✕</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Button type="submit" loading={loading} className="w-full" size="lg">Submit for Approval</Button>
    </form>
  );
}
