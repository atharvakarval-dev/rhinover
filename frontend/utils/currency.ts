export const formatAmount = (value: number, currency?: string) => {
    if(!value) {return null;}
    if(currency) {
        return Number(value).toLocaleString(`en-${currency ? currency.slice(0,2) : 'IN'}`, { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 0 });
    }
    return Number(value).toLocaleString(`en-${currency ? currency.slice(0,2) : 'IN'}`);
}