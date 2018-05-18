define(['jquery', 'opflow/model/opflowxhr'], function($, opflowXhr) {

    // Private members
    function patient() {
        return {
            PatientID: null,
            FirstName: null,
            LastName: null,
            Initials: null,
            BirthDate: null,
            Gender: null,
            BMI: null,
            DemoData: []
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Patient object.
         * @return Card
         */
        new: function() {
            return patient();
        },

        /**
         * Passes an array of Patient objects to the success callback.
         * @param function successCallback
         */
        find: function(successCallback) {

        },

        /**
         * Passes the Patient object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        get: function(id, successCallback) {
            opflowXhr.get(
                '/api/Patient',
                {
                    patientId: id
                },
                successCallback
            );
        },

        /**
         * Passes the Patient object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        getList: function (patientIds, successCallback) {
            opflowXhr.get(
                '/api/Patient/array',
                {
                    patientIdArrayJson: patientIds
                },
                successCallback
            );
        },

        /**
         * Saves the provided patient object.  If id is provided, updates; otherwise creates new.
         * @param cardObject
         * @param function successCallback
         */
        save: function(cardObject, successCallback) {

        },

        /**
         * Deletes the patient having the specified id and calls the success callback.
         * @param id
         * @param function successCallback
         */
        delete: function(id, successCallback) {

        },

        /**
         * Returns the string name of a data type given its id.
         * @param dataTypeId
         * @return string
         */
        mapDataType: function(dataTypeId) {
            switch (dataTypeId) {
                case 1: return 'MedicalHistory'; break;
                case 2: return 'RiskFactors'; break;
                case 3: return 'Medications'; break;
                case 4: return 'Allergies'; break;
                case 5: return 'LabResults'; break;
                case 6: return 'PastProcedureResult'; break;
            }
            return 'Other';
        }
    };
});