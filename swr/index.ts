"use client";

import useSWR, { type Fetcher, type Key, type SWRConfiguration } from "swr";

const defaults = { revalidateOnFocus: false };

export function useAppSWR<Data, K extends Key>(
    key: K,
    fetcher: Fetcher<Data, K>,
    options?: SWRConfiguration<Data, Error, Fetcher<Data, K>>,
) {
    return useSWR<Data, Error, K>(key, fetcher, { ...defaults, ...options });
}
