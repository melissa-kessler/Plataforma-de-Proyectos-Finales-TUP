"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ROUTES } from "@/constants";
import { SearchInput } from "@/components/ui/forms/SearchInput";
import { Container } from "@/components/layout/Container";

export function StudentSearchBar() {
  const router = useRouter();
  const initial = useSearchParams().get("search") ?? "";
  const [value, setValue] = useState(initial);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      const q = value.trim();
      router.replace(q ? `${ROUTES.students}?search=${encodeURIComponent(q)}` : ROUTES.students);
    }, 350);
    return () => clearTimeout(timer);
  }, [value, router]);

  return (
    <div className="border-b border-line-soft bg-white">
      <Container className="py-4">
        <div className="w-full sm:max-w-[420px]">
          <SearchInput
            aria-label="Buscar estudiante por nombre o rol"
            placeholder="Buscar por nombre o rol"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>
      </Container>
    </div>
  );
}