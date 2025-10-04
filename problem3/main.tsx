interface WalletBalance {
  currency: string;
  amount: number;
}
interface FormattedWalletBalance {
  currency: string;
  amount: number;
  formatted: string;
}

interface Props extends BoxProps {

}
const WalletPage: React.FC<Props> = (props: Props) => {
  const { children, ...rest } = props;
  const balances = useWalletBalances();
  const prices = usePrices();

  const getPriority = (blockchain: any): number => {
    switch (blockchain) {
      case 'Osmosis':
        return 100
      case 'Ethereum':
        return 50
      case 'Arbitrum':
        return 30
      case 'Zilliqa':
        return 20
      case 'Neo':
        return 20
      default:
        return -99
    }
  }

  const sortedBalances = React.useMemo(() => {
    return balances
      .filter((balance: any) => {
        const priority = getPriority(balance.blockchain);
        return priority > -99 && balance.amount > 0;
      })
      .sort((a: any, b: any) => {
        const pa = getPriority(a.blockchain);
        const pb = getPriority(b.blockchain);
        return pb - pa;
      });
  }, [balances]);

  const rows = sortedBalances.map((balance: any) => {
    const usdValue = prices && prices[balance.currency] ? prices[balance.currency] * balance.amount : 0;
    return (
      <WalletRow
        className={classes?.row}
        key={balance.currency}
        amount={balance.amount}
        usdValue={usdValue}
        formattedAmount={balance.amount.toFixed(2)}
      />
    );
  });

  return (
    <div {...rest}>
      {rows}
    </div>
  )
}