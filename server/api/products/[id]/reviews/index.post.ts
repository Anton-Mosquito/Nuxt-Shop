import {
  productIdParamsSchema,
  type ProductIdParamsInput,
} from "~~/shared/schemas";
import {
  reviewSchema,
  type ReviewInput,
} from "~~/shared/schemas/review.schema";
import { createReview } from "~~/server/services";

export default defineEventHandler(async (event) => {
  const { id }: ProductIdParamsInput = await getValidatedRouterParams(
    event,
    productIdParamsSchema.parse,
  );

  const body: ReviewInput = await readValidatedBody(event, reviewSchema.parse);

  return await createReview(id, body);
});
