import axios from 'axios';

export const sendSlackNotification = async (webhookUrl: string, message: string) => {
    if (!webhookUrl) {
        console.warn('No Slack webhook URL provided, skipping notification.');
        return;
    }

    try {
        await axios.post(webhookUrl, {
            text: message
        });
    } catch (error) {
        console.error('Error sending Slack notification:', error);
    }
};
