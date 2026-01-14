import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';

interface QuoteWidgetProps {
    quote: string;
    author: string;
    themeColor: string;
}

export function QuoteWidget({ quote, author, themeColor }: QuoteWidgetProps) {
    return (
        <FlexWidget
            style={{
                height: 'match_parent',
                width: 'match_parent',
                backgroundColor: (themeColor || '#1a1a2e') as any,
                borderRadius: 16,
                padding: 16,
                justifyContent: 'center',
                alignItems: 'center',
            }}
            clickAction="OPEN_APP"
        >
            <TextWidget
                text={`"${quote}"`}
                style={{
                    fontSize: 18,
                    color: '#ffffff',
                    fontFamily: 'sans-serif-medium',
                    textAlign: 'center',
                    marginBottom: 8,
                }}
            />
            <TextWidget
                text={`— ${author}`}
                style={{
                    fontSize: 14,
                    color: '#dddddd',
                    fontStyle: 'italic',
                    textAlign: 'center',
                }}
            />
        </FlexWidget>
    );
}
