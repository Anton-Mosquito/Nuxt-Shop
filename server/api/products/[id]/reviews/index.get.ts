import {
  productIdParamsSchema,
  type ProductIdParamsInput,
} from "~~/shared/schemas";
import { getReviewsByProductId } from "~~/server/services";

export default defineEventHandler(async (event): Promise<Review[]> => {
  const { id }: ProductIdParamsInput = await getValidatedRouterParams(
    event,
    productIdParamsSchema.parse
  );

  return await getReviewsByProductId(id);
});