import { Link } from '@inertiajs/react';
import { Fragment } from 'react';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

function renderBreadcrumbTitle(title: string) {
    const openParen = title.indexOf(' (');

    if (openParen === -1 || !title.endsWith(')')) {
        return title;
    }

    const base = title.slice(0, openParen);
    const filter = title.slice(openParen);

    return (
        <span>
            {base}
            <span className="font-normal text-muted-foreground/80">
                {filter}
            </span>
        </span>
    );
}

export function Breadcrumbs({
    breadcrumbs,
    currentIndex,
    onItemClick,
}: {
    breadcrumbs: BreadcrumbItemType[];
    currentIndex?: number;
    onItemClick?: (index: number) => void;
}) {
    const activeIndex = currentIndex ?? breadcrumbs.length - 1;

    return (
        <>
            {breadcrumbs.length > 0 && (
                <Breadcrumb>
                    <BreadcrumbList>
                        {breadcrumbs.map((item, index) => {
                            const isCurrent = index === activeIndex;
                            const isFuture = index > activeIndex;
                            const isLast = index === breadcrumbs.length - 1;

                            return (
                                <Fragment key={index}>
                                    <BreadcrumbItem>
                                        {isCurrent ? (
                                            <BreadcrumbPage className="font-semibold text-foreground">
                                                {renderBreadcrumbTitle(
                                                    item.title,
                                                )}
                                            </BreadcrumbPage>
                                        ) : (
                                            <BreadcrumbLink asChild>
                                                <Link
                                                    href={item.href}
                                                    onClick={() =>
                                                        onItemClick?.(index)
                                                    }
                                                    className={
                                                        isFuture
                                                            ? 'text-muted-foreground/45 transition-colors hover:text-foreground'
                                                            : 'transition-colors hover:text-foreground'
                                                    }
                                                    title={
                                                        isFuture
                                                            ? 'Maju ke halaman ini'
                                                            : undefined
                                                    }
                                                >
                                                    {renderBreadcrumbTitle(
                                                        item.title,
                                                    )}
                                                </Link>
                                            </BreadcrumbLink>
                                        )}
                                    </BreadcrumbItem>
                                    {!isLast && (
                                        <BreadcrumbSeparator
                                            className={
                                                isFuture
                                                    ? 'opacity-35'
                                                    : undefined
                                            }
                                        />
                                    )}
                                </Fragment>
                            );
                        })}
                    </BreadcrumbList>
                </Breadcrumb>
            )}
        </>
    );
}
