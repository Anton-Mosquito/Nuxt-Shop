export const useAbsoluteUrl = (path: MaybeRefOrGetter<string>) => {
  const requestURL = useRequestURL();

  return computed(() => {
    const resolvedPath = toValue(path);
    return new URL(resolvedPath, requestURL.origin).toString();
  });
};

export const useCanonicalHead = (path?: MaybeRefOrGetter<string>) => {
  const route = useRoute();
  const canonicalUrl = useAbsoluteUrl(() => toValue(path) ?? route.path);

  useHead(() => ({
    link: [{ rel: "canonical", href: canonicalUrl.value }],
  }));

  return { canonicalUrl };
};

export const useDefaultOgImage = (
  src?: MaybeRefOrGetter<string | undefined>,
) => {
  return computed(() => useImageUrl(toValue(src)));
};
