import { fetchPrices } from '@/lib/fetchers/coingecko';
import { fetchWhaleTransactions } from '@/lib/fetchers/etherscan';
import { fetchSolanaTransactions } from '@/lib/fetchers/solscan';
import { fetchDefiTVL, fetchStakingYields } from '@/lib/fetchers/defillama';
import { fetchCryptoNews } from '@/lib/fetchers/news';
import type {
  DefiProtocol,
  IntentResult,
  NewsItem,
  PriceData,
  QueryResponse,
  StakingPool,
  WhaleTransaction,
} from '@/types';

export async function fetchForIntents(route: {
  intents: IntentResult['intents'];
  coins: string[];
}): Promise<{ data: Partial<QueryResponse>; errors: Record<string, string> }> {
  const [priceRes, whaleEthRes, whaleSolRes, defiRes, stakingRes, newsRes] = await Promise.allSettled([
    route.intents.includes('PRICE')
      ? fetchPrices(route.coins.length ? route.coins : ['bitcoin', 'ethereum'])
      : Promise.resolve([] as PriceData[]),
    route.intents.includes('WHALE') ? fetchWhaleTransactions() : Promise.resolve([] as WhaleTransaction[]),
    route.intents.includes('WHALE') ? fetchSolanaTransactions() : Promise.resolve([] as WhaleTransaction[]),
    route.intents.includes('DEFI_TVL') ? fetchDefiTVL() : Promise.resolve([] as DefiProtocol[]),
    route.intents.includes('STAKING') ? fetchStakingYields() : Promise.resolve([] as StakingPool[]),
    route.intents.includes('NEWS') || route.intents.includes('GOVERNANCE')
      ? fetchCryptoNews()
      : Promise.resolve([] as NewsItem[]),
  ]);

  const errors: Record<string, string> = {};
  const extract = <T>(res: PromiseSettledResult<T>, key: string): T | undefined => {
    if (res.status === 'rejected') {
      errors[key] = 'Fetch failed';
      return undefined;
    }
    return res.value;
  };

  const priceData = extract(priceRes, 'price') as PriceData[] | undefined;
  const whaleEth = extract(whaleEthRes, 'whale_eth') as WhaleTransaction[] | undefined;
  const whaleSol = extract(whaleSolRes, 'whale_sol') as WhaleTransaction[] | undefined;
  const newsData = extract(newsRes, 'news') as NewsItem[] | undefined;
  const defiData = extract(defiRes, 'defi') as DefiProtocol[] | undefined;
  const stakingData = extract(stakingRes, 'staking') as StakingPool[] | undefined;
  const whaleCombined = [...(whaleEth || []), ...(whaleSol || [])];

  const data: Partial<QueryResponse> = {
    price: priceData && priceData.length ? priceData : undefined,
    whale: whaleCombined.length ? whaleCombined : undefined,
    news: newsData && newsData.length ? newsData : undefined,
    defi: defiData && defiData.length ? defiData : undefined,
    staking: stakingData && stakingData.length ? stakingData : undefined,
  };

  return { data, errors };
}
