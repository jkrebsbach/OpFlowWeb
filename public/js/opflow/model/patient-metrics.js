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
            opflowXhr.post(
                '/api/patientMetric',
                {
                    TextPayload: question
                },
                successCallback
            );
        },

        insertPatientMetricAnswer: function (metricId, question, successCallback) {
            opflowXhr.post(
                '/api/patientMetric/answer?' + $.param({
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
                '/api/patientMetric/profile?' + $.param({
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
                '/api/patientMetric/profile?' + $.param({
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
                '/api/patientMetric?' + $.param({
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
                '/api/patientMetric/answer?' + $.param({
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
                '/api/patientMetric?' + $.param({
                    PatientMetricID: metricId
                }),
                {},
                successCallback
            );
        },

        deletePatientMetricAnswer: function (answerId, successCallback) {
            opflowXhr.delete(
                '/api/patientMetric/answer?' + $.param({
                    PatientMetricAnswerID: answerId
                }),
                {},
                successCallback
            );
        }
    };
});