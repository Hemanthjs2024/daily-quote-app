import React from 'react';
import { registerWidgetTaskHandler } from 'react-native-android-widget';
import { QuoteWidget } from './src/widgets/QuoteWidget';

export function widgetTaskHandler(props) {
    switch (props.widgetAction) {
        case 'WIDGET_ADDED':
        case 'WIDGET_UPDATE':
        case 'WIDGET_RESIZED':
            // On update, we render the widget with the data passed in props, 
            // or fallback to default if no data is present yet.
            // Data is typically pushed from the app via requestWidgetUpdate
            const { quote, author, themeColor } = props;

            props.renderWidget(
                <QuoteWidget
                    quote={quote || "Open the app to see today's quote!"}
                    author={author || "Daily Quote"}
                    themeColor={themeColor || "#1a1a2e"}
                />
            );
            break;
        default:
            break;
    }
}

registerWidgetTaskHandler(widgetTaskHandler);
