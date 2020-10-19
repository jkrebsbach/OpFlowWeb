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

        insertProfileMetric: function (metricType, questionType, question, parentMetricAnswerId, successCallback) {
            opflowXhr.post(
                '/api/procedureProfileMetric',
                {
                    MetricType: metricType,
                    QuestionType: questionType,
                    TextPayload: question,
                    ParentMetricAnswerID: parentMetricAnswerId,
                },
                successCallback
            );
        },

        insertProfileMetricAnswer: function (metricId, question, successCallback) {
            opflowXhr.post(
                '/api/procedureProfileMetric/answer?' + $.param({
                        MetricID: metricId
                }),
                {
                    TextPayload: question
                },
                successCallback
            );
        },

        updateProfileMetricXref: function (procedureProfileId, metricId, answers, successCallback) {
            opflowXhr.put(
                '/api/procedureProfileMetric/profile?' + $.param({
                    ProcedureProfileID: procedureProfileId,
                    MetricID: metricId
                }),
                {
                    Answers: answers
                },
                successCallback
            );
        },

        deleteProfileMetricXref: function (procedureProfileId, metricId, successCallback) {
            opflowXhr.delete(
                '/api/procedureProfileMetric/profile?' + $.param({
                    ProcedureProfileID: procedureProfileId,
                    MetricID: metricId
                }),
                {
                },
                successCallback
            );
        },

        updateProfileMetric: function (metricId, questionOwner, questionType, question, successCallback) {
            opflowXhr.put(
                '/api/procedureProfileMetric?' + $.param({
                    MetricID: metricId
                }),
                {
                    QuestionOwner: questionOwner,
                    QuestionType: questionType,
                    TextPayload: question
                },
                successCallback
            );
        },

        updateProfileMetricAnswer: function (answerId, answer, successCallback) {
            opflowXhr.put(
                '/api/procedureProfileMetric/answer?' + $.param({
                    MetricAnswerID: answerId
                }),
                {
                    TextPayload: answer
                },
                successCallback
            );
        },

        deleteProfileMetric: function (metricId, successCallback) {
            opflowXhr.delete(
                '/api/procedureProfileMetric?' + $.param({
                    MetricID: metricId
                }),
                {},
                successCallback
            );
        },

        deleteProfileMetricAnswer: function (answerId, successCallback) {
            opflowXhr.delete(
                '/api/procedureProfileMetric/answer?' + $.param({
                    MetricAnswerID: answerId
                }),
                {},
                successCallback
            );
        }
    };
});