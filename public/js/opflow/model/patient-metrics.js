define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function sales() {
        return {
        };
    }

    // Public API
    return {

        getMetrics: function (successCallback) {
            opflowXhr.get(
                '/api/patientMetric',
                {},
                successCallback
            );
        },

        insertPatientMetric: function (question, successCallback) {
            opflowXhr.put(
                '/api/patientMetric',
                {
                    TextPayload: question
                },
                successCallback
            );
        }
    };
});