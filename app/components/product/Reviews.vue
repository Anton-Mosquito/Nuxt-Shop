<script setup lang="ts">
import type { ReviewInput } from "~~/shared/schemas/review.schema";
import { API_ENDPOINTS, MESSAGES, ERROR_MESSAGES } from "~/constants";

interface Props {
  productId: number;
}

const { productId } = defineProps<Props>();
const { reviews, pending, error, loadReviews, isLoaded, refresh } =
  useProductReviews(productId);
const { success, error: toastError } = useToast();

onMounted(() => {
  if (!isLoaded.value) {
    loadReviews();
  }
});

const allReviews = computed(() => reviews.value ?? []);
const hasReviews = computed(() => allReviews.value.length > 0);

const handleSubmit = async (reviewData: ReviewInput) => {
  try {
    await $fetch<ReviewInput>(API_ENDPOINTS.REVIEWS(productId), {
      method: "POST",
      body: reviewData,
    });
    await refresh();
    success({ message: MESSAGES.SUCCESS("Submit Review") });
  } catch (error) {
    console.error("Failed to submit review:", error);
    toastError({ message: ERROR_MESSAGES.SUBMIT_REVIEW });
  }
};
</script>

<template>
  <div class="max-w-3xl">
    <h3 class="text-xl font-medium mb-6">
      Reviews ({{ hasReviews ? allReviews.length : 0 }})
    </h3>

    <SkeletonReview v-if="pending && !hasReviews" :count="3" />

    <div v-else-if="error" class="text-red-500 p-4 bg-red-50 rounded">
      Failed to load reviews. Please try again.
    </div>

    <div v-else-if="hasReviews" class="flex flex-col gap-6 mb-10">
      <div
        v-for="review in allReviews"
        :key="review.id"
        class="pb-6 border-b border-solid border-[var(--color-gray)]"
      >
        <div class="flex gap-3">
          <UiAvatar
            :src="`https://api.dicebear.com/9.x/avataaars/png?seed=${review.reviewerName}`"
            :alt="review.reviewerName"
            size="sm"
            class="flex-shrink-0"
          />
          <div class="flex-1">
            <div class="flex justify-between items-center mb-2">
              <div class="font-medium text-[var(--color-black)]">
                {{ review.reviewerName }}
              </div>
              <NuxtTime
                v-if="review.createdAt"
                :datetime="review.createdAt"
                class="text-sm"
                year="numeric"
                month="long"
                day="numeric"
                hour="2-digit"
                minute="2-digit"
              />
            </div>
            <UiStarRating :rating="review.rating" size="20px" />
            <p class="text-sm leading-[1.6] mt-3 text-[var(--color-dark-gray)]">
              {{ review.comment }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <div
      v-else-if="!pending && !hasReviews"
      class="text-gray-500 text-center py-8"
    >
      No reviews yet. Be the first to leave a review!
    </div>

    <LazyProductReviewForm
      hydrate-on-interaction="mouseover"
      @submit="handleSubmit"
    />
  </div>
</template>
