"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { updatePropertyAction, createRoomAction } from "@/actions/property.actions";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import toast from "react-hot-toast";

const AMENITY_OPTIONS = ["WiFi", "Food Included", "AC", "Laundry", "Parking", "Security", "Attached Bathroom", "TV", "Gym", "CCTV"];

interface Props {
  property: {
    id: string; name: string; description: string; type: string; gender: string;
    address: string; latitude: number; longitude: number; distanceFromCollege: number | null;
    isActive: boolean; areaId: string; images: string[];
    amenities: { amenity: { name: string } }[];
    rooms: { id: string; roomNumber: string; type: string; totalBeds: number; availableBeds: number; pricePerMonth: number; securityDeposit: number; isAC: boolean; hasAttachedBath: boolean }[];
  };
  areas: { id: string; name: string }[];
}

export default function EditPropertyForm({ property, areas }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [amenities, setAmenities] = useState<string[]>(property.amenities.map((a) => a.amenity.name));
  const [rooms, setRooms] = useState(property.rooms);
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [roomLoading, setRoomLoading] = useState(false);
  const [images, setImages] = useState<string[]>(property.images ?? []);
  const [imageUrl, setImageUrl] = useState("");

  const addImage = () => {
    const url = imageUrl.trim();
    if (url && !images.includes(url)) setImages((p) => [...p, url]);
    setImageUrl("");
  };
  const removeImage = (url: string) => setImages((p) => p.filter((i) => i !== url));

  const toggle = (a: string) => setAmenities((p) => p.includes(a) ? p.filter((x) => x !== a) : [...p, a]);

  const handleAddRoom = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setRoomLoading(true);
    const fd = new FormData(e.currentTarget);
    fd.append("propertyId", property.id);
    const res = await createRoomAction(fd);
    setRoomLoading(false);
    if (!res.success) { toast.error(res.error ?? "Failed to add room"); return; }
    toast.success("Room added!");
    (e.target as HTMLFormElement).reset();
    setShowRoomForm(false);
    // Refresh rooms list from server
    const updated = await fetch(`/api/rooms?propertyId=${property.id}`).catch(() => null);
    if (updated?.ok) { const d = await updated.json(); setRooms(d); }
    else window.location.reload();
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    amenities.forEach((a) => fd.append("amenityNames", a));
    images.forEach((url) => fd.append("images", url));
    const res = await updatePropertyAction(property.id, fd);
    setLoading(false);
    if (!res.success) { toast.error(res.error ?? "Failed"); return; }
    toast.success("Property updated!");
    router.push("/owner/properties");
  };

  return (
    <form onSubmit={handleSubmit} suppressHydrationWarning className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      <Input name="name" label="Property Name" defaultValue={property.name} required />
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
        <textarea name="description" rows={3} required defaultValue={property.description}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Type</label>
          <select name="type" defaultValue={property.type} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100">
            <option value="HOSTEL">Hostel</option>
            <option value="PG">PG</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Gender</label>
          <select name="gender" defaultValue={property.gender} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100">
            <option value="BOYS">Boys</option>
            <option value="GIRLS">Girls</option>
          </select>
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Area</label>
        <select name="areaId" defaultValue={property.areaId} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100">
          {areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </div>
      <Input name="address" label="Full Address" defaultValue={property.address} required />
      <div className="grid grid-cols-2 gap-4">
        <Input name="latitude" type="number" step="any" label="Latitude" defaultValue={property.latitude} required />
        <Input name="longitude" type="number" step="any" label="Longitude" defaultValue={property.longitude} required />
      </div>
      <Input name="distanceFromCollege" type="number" step="0.1" label="Distance from College (km)" defaultValue={property.distanceFromCollege ?? ""} />
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
        <select name="isActive" defaultValue={String(property.isActive)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100">
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </div>
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Amenities</label>
        <div className="flex flex-wrap gap-2">
          {AMENITY_OPTIONS.map((a) => (
            <button key={a} type="button" onClick={() => toggle(a)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${amenities.includes(a) ? "border-blue-600 bg-blue-600 text-white" : "border-gray-300 text-gray-600 hover:border-blue-400 dark:border-gray-600 dark:text-gray-400"}`}>
              {a}
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Rooms ({rooms.length})</p>
          <button type="button" onClick={() => setShowRoomForm((v) => !v)}
            className="rounded-lg bg-blue-600 px-3 py-1 text-xs text-white hover:bg-blue-700">
            {showRoomForm ? "Cancel" : "+ Add Room"}
          </button>
        </div>
        {rooms.length > 0 && (
          <div className="space-y-2 mb-3">
            {rooms.map((r) => (
              <div key={r.id} className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm dark:bg-gray-700">
                <span>Room {r.roomNumber} · {r.type} · {r.availableBeds}/{r.totalBeds} beds</span>
                <span className="font-semibold text-blue-600">₹{r.pricePerMonth}/mo</span>
              </div>
            ))}
          </div>
        )}
        {showRoomForm && (
          <form onSubmit={handleAddRoom} className="rounded-xl border border-dashed border-blue-300 p-4 space-y-3 dark:border-blue-700">
            <p className="text-xs font-semibold text-blue-600">New Room</p>
            <div className="grid grid-cols-2 gap-3">
              <Input name="roomNumber" label="Room No." placeholder="101" required />
              <div>
                <label className="mb-1 block text-xs font-medium text-gray-700 dark:text-gray-300">Type</label>
                <select name="type" required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100">
                  <option value="SINGLE">Single</option>
                  <option value="DOUBLE">Double</option>
                  <option value="TRIPLE">Triple</option>
                  <option value="DORMITORY">Dormitory</option>
                </select>
              </div>
              <Input name="totalBeds" type="number" label="Total Beds" placeholder="2" required />
              <Input name="availableBeds" type="number" label="Available Beds" placeholder="2" required />
              <Input name="pricePerMonth" type="number" label="Price/Month (₹)" placeholder="5000" required />
              <Input name="securityDeposit" type="number" label="Security Deposit (₹)" placeholder="10000" required />
            </div>
            <div className="flex gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" name="isAC" value="true" className="rounded" /> AC
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" name="hasAttachedBath" value="true" className="rounded" /> Attached Bath
              </label>
            </div>
            <Button type="submit" loading={roomLoading} size="sm">Add Room</Button>
          </form>
        )}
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

      <div className="flex gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={() => router.back()}>Cancel</Button>
        <Button type="submit" loading={loading} className="flex-1">Save Changes</Button>
      </div>
    </form>
  );
}
