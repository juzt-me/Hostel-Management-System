"use client";

import { useState } from "react";
import { createReviewAction } from "@/actions/property.actions";
import StarRating from "@/components/ui/StarRating";
import Button from "@/components/ui/Button";
import toast from "react-hot-toast";

export default function ReviewForm({ propertyId }: { propertyId: string }) {
  const [rating, setRating] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (rating === 0) { toast.error("Please select a rating"); return; }
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    fd.append("propertyId", propertyId);
    fd.append("overallRating", String(rating));
    const res = await createReviewAction(fd);
    setLoading(false);
    if (!res.success) { toast.error(res.error ?? "Failed to submit review"); return; }
    toast.success("Review submitted!");
    (e.target as HTMLFormElement).reset();
    setRating(0);
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-gray-200 p-4 dark:border-gray-700 space-y-3">
      <h3 className="font-semibold text-sm">Write a Review</h3>
      <div>
        <p className="text-xs text-gray-500 mb-1">Overall Rating</p>
        <StarRating rating={rating} interactive onChange={setRating} size="lg" />
      </div>
      <textarea
        name="comment"
        rows={3}
        placeholder="Share your experience..."
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
      />
      <Button type="submit" loading={loading} size="sm">Submit Review</Button>
    </form>
  );
}
