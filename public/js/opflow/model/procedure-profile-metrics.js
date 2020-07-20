define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function sales() {
        return {
        };
    }

    // Public API
    return {

        getMetrics: function (metricType, successCallback) {
            opflowXhr.get(
                '/api/procedureProfileMetric',
                {
                    MetricType: metricType
                },
                successCallback
            );
        },

        insertPatientMetric: function (metricType, question, successCallback) {
            opflowXhr.post(
                '/api/procedureProfileMetric',
                {
                    MetricType: metricType,
                    TextPayload: question
                },
                successCallback
            );
        },

        insertPatientMetricAnswer: function (metricId, question, successCallback) {
            opflowXhr.post(
                '/api/procedureProfileMetric/answer?' + $.param({
                        PatientMetricID: metricId
                }),
                {
                    TextPayload: question
                },
                successCallback
            );
        },

        updateProfilePatientMetric: function (procedureProfileId, metricId, answers, successCallback) {
            opflowXhr.put(
                '/api/procedureProfileMetric/profile?' + $.param({
                    ProcedureProfileID: procedureProfileId,
                    PatientMetricID: metricId
                }),
                {
                    Answers: answers
                },
                successCallback
            );
        },

        deleteProfilePatientMetric: function (procedureProfileId, metricId, successCallback) {
            opflowXhr.delete(
                '/api/procedureProfileMetric/profile?' + $.param({
                    ProcedureProfileID: procedureProfileId,
                    PatientMetricID: metricId
                }),
                {
                },
                successCallback
            );
        },

        updatePatientMetric: function (metricId, question, successCallback) {
            opflowXhr.put(
                '/api/procedureProfileMetric?' + $.param({
                    PatientMetricID: metricId
                }),
                {
                    TextPayload: question
                },
                successCallback
            );
        },

        updatePatientMetricAnswer: function (answerId, answer, successCallback) {
            opflowXhr.put(
                '/api/procedureProfileMetric/answer?' + $.param({
                    PatientMetricAnswerID: answerId
                }),
                {
                    TextPayload: answer
                },
                successCallback
            );
        },

        deletePatientMetric: function (metricId, successCallback) {
            opflowXhr.delete(
                '/api/procedureProfileMetric?' + $.param({
                    PatientMetricID: metricId
                }),
                {},
                successCallback
            );
        },

        deletePatientMetricAnswer: function (answerId, successCallback) {
            opflowXhr.delete(
                '/api/procedureProfileMetric/answer?' + $.param({
                    PatientMetricAnswerID: answerId
                }),
                {},
                successCallback
            );
        }
    };
});