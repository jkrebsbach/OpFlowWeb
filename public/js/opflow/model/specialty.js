define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function specialty() {
        return {
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Specialty object.
         * @return Card
         */
        new: function () {
            return specialty();
        },

        /**
         * Passes an array of Surgery objects to the success callback.
         * @param function successCallback
         */
        find: function (successCallback) {

        },

        /**
         * Passes an array of all specialties to the success callback.
         * @param id
         * @param function successCallback
         */
        get: function (successCallback) {
            opflowXhr.get(
                '/api/Specialty',
                {},
                successCallback
            );
        },

        getMasterSpecialties: function (successCallback) {
            opflowXhr.get(
                '/api/Specialty/Master',
                {},
                successCallback
            );
        },

        /**
         * Pass a list of users for the surgery to the success callback
         * @param id
         * @param successCallback
         */
        getSurgeonBySpecialty: function (specialtyId, successCallback) {
            opflowXhr.get(
                '/api/user/searchUsers',
                {
                    nameSearchText: null,
                    roleId: 1,
                    specialtyId: specialtyId
                },
                successCallback
            );
        },

        /**
         * Pass a list of users for the surgery to the success callback
         * @param id
         * @param successCallback
         */
        loadBundle: function (specialtyId, successCallback) {
            opflowXhr.get(
                '/api/Bundle',
                {
                    specialtyId: specialtyId
                },
                successCallback
            );
        },

        /**
         * Pass a list of users for the surgery to the success callback
         * @param id
         * @param successCallback
         */
        loadDefaults: function (cptCode, successCallback) {
            opflowXhr.get(
                '/api/card',
                {
                    cptCode: cptCode
                },
                successCallback
            );
        },

        createSpecialty: function (Name,
            Description, successCallback) {
                opflowXhr.post(
                    '/api/specialty',
                    {
                        Name: Name,
                        Description: Description
                    },
                    successCallback
                );
        },

        editSpecialty: function (specialtyId, Name, Description, masterSpecialtyId, successCallback) {
                opflowXhr.put(
                    '/api/specialty?' +
                    $.param(
                        {
                            specialtyId: specialtyId
                        }
                    ),
                    {
                        Name: Name,
                        Description: Description,
                        MasterSpecialtyID: masterSpecialtyId
                    },
                    successCallback
                );
        },

        addProcedureGroup: function (specialtyId, procedureGroupId, successCallback) {
            opflowXhr.put(
                '/api/specialty/procedureGroup?' +
                $.param(
                    {
                        specialtyId: specialtyId,
                        procedureGroupId: procedureGroupId
                    }
                ),
                {
                },
                successCallback
            );
        },

        removeProcedureGroup: function (specialtyId, procedureGroupId, successCallback) {
            opflowXhr.delete(
                '/api/specialty/procedureGroup?' +
                $.param(
                    {
                        specialtyId: specialtyId,
                        procedureGroupId: procedureGroupId
                    }
                ),
                {
                },
                successCallback
            );
        }

    };
});