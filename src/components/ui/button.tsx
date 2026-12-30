import {Slot} from '@radix-ui/react-slot';
import {clsx} from 'clsx';
import {twMerge} from 'tailwind-merge';
import type {ComponentProps} from 'react';

type ButtonProps=ComponentProps<'button'>&{asChild?:boolean;variant?:'primary'|'secondary'};
// Slot composition follows the shadcn/ui Button pattern.
export function Button({asChild=false,variant='primary',className,type='button',...props}:ButtonProps){
 const Component=asChild?Slot:'button';
 return <Component {...props} type={asChild?undefined:type} className={twMerge(clsx('button',variant,className))}/>;
}
