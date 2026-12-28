// Public client-side configuration for MedFlow AI
// IMPORTANT: Never put your Razorpay KEY_SECRET in frontend JavaScript.
// Store RAZORPAY_KEY_SECRET only in your backend or n8n environment variables (.env).

window.MEDFLOW_CONFIG = {
    razorpay: {
        // Replace with your Razorpay Test or Live Key ID (e.g. 'rzp_test_xxxxxxxxxxxxxx')
        keyId: 'rzp_test_YOUR_KEY_ID_HERE',
        currency: 'INR',
        name: 'MedFlow AI Hospital',
        description: 'OPD Appointment Consultation Fee',
        themeColor: '#059669'
    }
};
