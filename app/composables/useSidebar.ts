export const useSidebar = () => {
  const isOpen = useState<boolean>("sidebar-open", () => false);
  const activeSection = useState<string | null>("sidebar-section", () => null);

  const toggle = () => {
    isOpen.value = !isOpen.value;
  };

  const open = (section?: string) => {
    isOpen.value = true;
    if (section) {
      activeSection.value = section;
    }
  };

  const close = () => {
    isOpen.value = false;
    activeSection.value = null;
  };

  const setSection = (section: string) => {
    activeSection.value = section;
  };

  return {
    isOpen: readonly(isOpen), 
    activeSection: readonly(activeSection),

    toggle,
    open,
    close,
    setSection,
  };
};
