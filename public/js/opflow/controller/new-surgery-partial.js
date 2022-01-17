/**
 * /new-surgery.html page.
 */
define(['jquery',
    'opflow/model/surgery',
    'opflow/model/room',
    'opflow/model/cards',
    'opflow/model/specialty',
    'moment',
    'datepicker',
    'select2',
    'handlebars',
    'lodash',
    'text!opflow/view/new-surgery/app-content-header.html'],
    function ($, surgery, room, card, specialty, moment, datepicker, select2, hbr, lodash, template) {

        var surgeonPreferences = null;
        var trayGroups = null;
        var profiles = null;
        var proposals = null;

        _surgeonId = null;
        _cardId = null;

        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {

            // Disable surgeonName/Card until Speciality has been chosen
            $('#surgeonName').attr('disabled', 'disabled');
            $('#Card').attr('disabled', 'disabled');

            var today = moment();

            $('.datepicker').datetimepicker({
                format: 'MM/DD/YYYY'
            });

            $('.select2').select2({ width: '100%' });

            $('#dateofsurgery').val(today.format('MM/DD/YYYY'));

            // Load list of specialties on initialization
            initAPIcall();

            // Asynchronously load and compile the content-app-header template for this page.
            var compiledHeader = hbr.compile(template);

            // Insert the compiled app-header-template into the DOM.
            $('#content-app-heading').html(compiledHeader);

            //Enable surgeonName once Speciality has loaded and call the API
            $('#Specialty').change(function () {
                specialtyChanged();
            });

            $('#procedure-profile').change(function () {
                profileChanged();
            });

            $('#case-profile').change(function () {
                PopulateSurgeonPreferenceDropdown();
            });

            $('#surgeonName').change(function () {
                CardFlowRoomAPIcall();
                SurgeonPreferencesAPIcall();
            });

            $('#card-filter-chk').click(function () {
                CardFlowRoomAPIcall();
            });

            $('#surgeon-preference').change(function () {
                PopulateTrayGroupsDropdown();
            });

            // Three Buttons on the bottom of the New Surgery Page
            $('#savedone-button').click(function () {
                validateSurgery(saveDone);
            });
            $('#savenew-button').click(function () {
                validateSurgery(saveNew);
            });
            $('#discard-button').click(function () {
                window.history.back();
            });
        };

        function validateSurgery(callback) {
            var surgeon = $('#surgeonName').val();
            var caseNum = $('#caseNbr').val();

            if (caseNum == '') {
                alert('Case number is required');
                return;
            }

            if (surgeon == null || surgeon == '') {
                alert('Surgeon is required');
                return;
            }

            surgery.checkSurgeries(caseNum,
                function (surgeries) {
                    if (surgeries.length > 0) {
                        var proceed = confirm(`Surgery with case number ${caseNum} already exists.  Overwrite?`);
                        if (!proceed) return;
                    }

                    saveSurgery(function (data) {
                        callback(data);
                    });
                });
        }

        function saveDone(data) {
            var surgeryId = data;
            window.location.href = "/counts.html?surgeryId=" + surgeryId; //Go to new surgery page for done button
        };

        function saveNew(data) {
            window.location.reload(true);
        };

        function initAPIcall() {
            _cardId = window.getParameterByName('cardId');
            _surgeonId = window.getParameterByName('surgeonId');

            surgery.getNewSurgerySetup(function (data) {
                if (OpFlow.AuthorizedUser.PHILocation) {
                    $('.phi-row').show();
                }

                profiles = data.Profiles;
                proposals = data.Proposals;

                PopulateSpecialtyDropDown(data.Specialties);
                PopulateLateralityDropDown(data.Lateralities);
                PopulateRoomDropDown(data.Rooms);
                PopulateProcedureProfileDropDown(data.Profiles);
                PopulateSecondarySurgeonDropDown(data.Surgeons);
                PopulateTrayProposalDropDown(data.Proposals);

                if (_surgeonId != null) {
                    var surgeon = _.find(data.Surgeons, { UserID: parseInt(_surgeonId) });
                    if (surgeon != null) {
                        $('#Specialty').val(surgeon.SpecialtyID);
                        specialtyChanged();
                    }
                }
            });
        }

        function initVendor() {
            surgery.getVendorSetup(function (data) {
                PopulateHospitalDropdown(data.Providers);
                PopulateCaseProfileDropdown(data.CaseProfiles);

                trayGroups = data.TrayGroups;
            });
        }

        function specialtyChanged() {
            //Enable DropDowns
            $('#surgeonName').removeAttr('disabled');

            var specialtyId = $('#Specialty').val();
            specialty.getSurgeonBySpecialty(specialtyId, function (surgeons) {
                PopulateSurgeonDropDown(surgeons);
            });
        }

        function profileChanged() {
            //Enable DropDowns
            $('#proposal-count').removeAttr('disabled');

            var procedureProfileId = $('#procedure-profile').val();
            if (procedureProfileId != '')
                procedureProfileId = parseInt(procedureProfileId);

            var profile = _.find(profiles, { ProcedureProfileID: procedureProfileId });
            var filteredProposals = new Array();
            if (profile == null) {
                filteredProposals = proposals;
            } else {
                filteredProposals = _.filter(profile.Trays, { TrayType: 'internal' });
            }

            PopulateTrayProposalDropDown(filteredProposals);
        }

        function CardFlowRoomAPIcall() {
            var specialtyId = $('#Specialty').val();
            var userId = $('#surgeonName').val();
            if ($('#card-filter-chk').is(':checked')) {
                specialtyId = null;
                userId = null;
            }

            $('#Card').removeAttr('disabled');
            $('#please-wait-modal').modal('show');
            card.search(specialtyId, userId, null, null,
                function (cards) {
                    $('#please-wait-modal').modal('hide');

                    $('#Card').empty();
                    $.each(cards, function (i, item) {
                        $('#Card').append($('<option>', {
                            value: item.CardID,
                            text: item.OwnerLastName + ' - ' + item.CardDescription
                        }));
                    });

                    if (_cardId != null) {
                        $('#Card').val(_cardId);
                    }
                });
        }

        function SurgeonPreferencesAPIcall() {
            var userId = $('#surgeonName').val();

            surgery.getSurgeonPreferences(userId, function (data) {
                surgeonPreferences = data.SurgeonPreferences;
                PopulateSurgeonPreferenceDropdown();
            });
        }

        function PopulateTrayGroupsDropdown() {
            var surgeonPreferenceId = $('#surgeon-preference').val();

            $('#tray-group').empty();
            if (surgeonPreferenceId == '' || trayGroups == null)
                return;

            surgeonPreferenceId = parseInt(surgeonPreferenceId);
            var surgeonPreference = _.find(surgeonPreferences, { SurgeonPreferenceID: surgeonPreferenceId });

            if (surgeonPreference == null)
                return;

            $.each(surgeonPreference.TrayGroupID, function (idx, trayGroupId) {
                var trayGroup = _.find(trayGroups, { TrayGroupID: trayGroupId });
                if (trayGroup != null) {
                    $('#tray-group').append($('<option>', {
                        value: trayGroup.TrayGroupID,
                        text: trayGroup.GroupName
                    }));
                }
            });
        }

        function PopulateSurgeonPreferenceDropdown() {
            $('#surgeon-preference').empty();

            if (surgeonPreferences == null)
                return;

            var caseProfileId = $('#case-profile').val();
            if (caseProfileId == '')
                caseProfileId = null;
            else
                caseProfileId = parseInt(caseProfileId);

            $('#surgeon-preference').append($('<option>', {
                value: '',
                text: 'Select surgeon preference'
            }));

            $.each(surgeonPreferences, function (i, preference) {
                if (caseProfileId == null || preference.CaseProfileID == caseProfileId) {
                    $('#surgeon-preference').append($('<option>', {
                        value: preference.SurgeonPreferenceID,
                        text: preference.PreferenceName
                    }));
                }
            });
        }

        function PopulateSpecialtyDropDown(data) {
            $.each(data, function (i, item) {
                $('#Specialty').append($('<option>', {
                    value: item.SpecialtyID,
                    text: item.SpecialtyDescription
                }));
            });
            if (OpFlow.AuthorizedUser.SpecialtyID != null) {
                $('#Specialty').val(OpFlow.AuthorizedUser.SpecialtyID);
                specialtyChanged();
            }
        }

        function PopulateProcedureProfileDropDown(data) {
            $.each(data, function (i, item) {
                $('#procedure-profile').append($('<option>', {
                    value: item.ProcedureProfileID,
                    text: item.ProcedureProfileName
                }));
            });
        }

        function PopulateSurgeonDropDown(data) {
            $('#surgeonName').empty();
            $.each(data, function (i, item) {
                $('#surgeonName').append($('<option>', {
                    value: item.UserID,
                    text: item.LastName + ', ' + item.FirstName
                }));
            });
            if (OpFlow.AuthorizedUser.RoleID == 1) {
                $('#surgeonName').val(OpFlow.AuthorizedUser.UserID);
            }
            if (_surgeonId != null) {
                $('#surgeonName').val(_surgeonId);
            }

            CardFlowRoomAPIcall();
            SurgeonPreferencesAPIcall();
        }

        function PopulateTrayProposalDropDown(data) {
            $('#proposal-count').empty().append('<option value=""></option');
            $.each(data, function (i, item) {
                $('#proposal-count').append($('<option>', {
                    value: item.TrayProposalID,
                    text: item.TrayName
                }));
            });
        }

        function PopulateRoomDropDown(data) {
            $.each(data, function (i, item) {
                $('#roomList').append($('<option>', {
                    value: item.RoomID,
                    text: item.RoomDescription
                }));
            });
        }

        function PopulateSecondarySurgeonDropDown(data) {
            $.each(data, function (i, item) {
                $('#secondarySurgeon').append($('<option>', {
                    value: item.UserID,
                    text: item.Title + ' ' + item.LastName + ', ' + item.FirstName
                }));
            });
        }

        function PopulateLateralityDropDown(data) {
            $.each(data, function (i, item) {
                $('#Laterality').append($('<option>', {
                    value: item.LateralityID,
                    text: item.LateralityDescription
                }));
            });
        }

        function PopulateHospitalDropdown(providers) {
            $.each(providers, function (i, provider) {
                $.each(provider.Locations, function (i, location) {
                    $('#Hospital').append($('<option>', {
                        value: location.LocationID,
                        text: provider.ProviderName + ' - ' + location.LocationName
                    }));
                });
            });
        }

        function PopulateCaseProfileDropdown(caseProfiles) {
            $.each(caseProfiles, function (i, caseProfile) {
                $('#case-profile').append($('<option>', {
                    value: caseProfile.CaseProfileID,
                    text: caseProfile.CaseProfileName
                }));
            });
        }

        function saveSurgery(successCallback) {
            var surgeryDate = $('#dateofsurgery').val();
            var locationId = $('#Hospital').val();
            var patientId = $('#patientID').val();
            if (locationId != null && locationId == '') {
                alert('Hospital is required');
                return;
            }

            if (surgeryDate == '') {
                alert('Surgery date is required');
                return;
            }

            // For sites with phi - verify PHI data has been added
            if (OpFlow.AuthorizedUser.PHILocation) {

                if (patientId == '') {
                    alert('Patient ID is required');
                    return;
                }
            }

            surgeryDate = surgeryDate + ' ' + $('#surgery-hour').val() + ':' + $('#surgery-minute').val() + ':00.000Z';

            surgery.newSurgery(
                $('#Hospital').val(),
                $('#caseNbr').val(),
                $('#patientID').val(),
                $('#dateOfBirth').val() + ' 00:00:00.000Z',
                $('#gender').val(),
                $('#fname').val(),
                $('#lname').val(),
                $('#minit').val(),
                $('#bmi').val(),
                $('#Specialty').val(),
                $('#surgeonName').val(),
                $('#roomList').val(),
                $('#Card').val(),
                $('#Laterality').val(),
                $('#case-profile').val(),
                $('#surgeon-preference').val(),
                $('#tray-group').val(),
                $('#secondarySurgeon').val(),
                surgeryDate, //scheduleDate (dateTime) "03/05/2018 22:14:34.303Z"
                $('#proposal-count').val(),
                $('#metrics-required').is(':checked'),
                function (data) {       //Success callback
                    successCallback(data);
                },
                function (data) {
                    alert(data); // Error callback
                });
        }

        // Public API
        return {
            init: init,

            initVendor: initVendor
        };
    });