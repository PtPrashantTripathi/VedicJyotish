import type { ComponentProps } from "react";
import { useSessionContext } from "src/frontend/contexts/SessionContext";
import type { ValidPageType } from "src/frontend/pages";

type Props = Omit<ComponentProps<"a">, "href" | "onClick"> & {
    page: ValidPageType;
};

export default function ToolLink({ page, ...props }: Props) {
    const session = useSessionContext();
    const active = session.searchParams.page === page;

    return (
        <a
            aria-current={active ? "page" : undefined}
            {...props}
            href={page === "Home" ? "./" : `?page=${page}`}
            onClick={event => {
                if (
                    event.button !== 0 ||
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey
                )
                    return;
                event.preventDefault();
                session.updateSearchParams({ page });
                session.setNav(false);
                window.scrollTo(0, 0);
            }}
        />
    );
}
