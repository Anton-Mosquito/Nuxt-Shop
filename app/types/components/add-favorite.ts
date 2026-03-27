import type { AddFavoriteVariants } from "~/components/ui/variants";

export interface AddFavoriteProps {
  id: number;
  productTitle?: string;
  isShown?: boolean;
  variant?:  AddFavoriteVariants["variant"];
}

