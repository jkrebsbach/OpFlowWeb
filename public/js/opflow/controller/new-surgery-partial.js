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

        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {

            // Disable surgeonName until Speciality has been chosen
            $('#surgeonName').attr('disabled', 'disabled');
            $('#Bundle').attr('disabled', 'disabled');

            // Disable Default Card/Flow/Room until bundle is called
            $('#Card').attr('disabled', 'disabled');
            $('#defaultFlow').attr('disabled', 'disabled');
            $('#defaultRoom').attr('disabled', 'disabled');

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

            $('#case-profile').change(function () {
                PopulateSurgeonPreferenceDropdown();
            });

            $('#surgeonName').change(function () {
                var bundleId = $('#Bundle').val();
                var userId = $('#surgeonName').val();
                CardFlowRoomAPIcall(bundleId, userId);
                SurgeonPreferencesAPIcall(userId);
            });

            //Enable surgeonName once Speciality has loaded and call the API
            $('#Bundle').change(function () {

                var bundleId = $('#Bundle').val();
                var userId = $('#surgeonName').val();
                CardFlowRoomAPIcall(bundleId, userId);

            });

            $('#surgeon-preference').change(function () {
                PopulateTrayGroupsDropdown();
            });

            // Three Buttons on the bottom of the New Surgery Page
            $('#savedone-button').click(function () {
                saveSurgery(function (data) {
                    var surgeryId = data;
                    window.location.href = "/surgery.html?surgeryId=" + surgeryId; //Go to new surgery page for done button

                });
            });
            $('#savenew-button').click(function () {
                saveSurgery(function (data) {
                    window.location.reload(true);
                });

            });
            $('#discard-button').click(function () {
                window.history.back();
            });
        };

        function initAPIcall() {
            surgery.getNewSurgerySetup(function (data) {
                PopulateSpecialtyDropDown(data.Specialties);
                PopulateLateralityDropDown(data.Lateralities);
                PopulateRoomDropDown(data.Rooms);
                PopulateSecondarySurgeonDropDown(data.Surgeons);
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
            $('#Bundle').removeAttr('disabled');
            $('#Card').removeAttr('disabled');

            var specialtyId = $('#Specialty').val();


            specialty.getSurgeonBySpecialty(specialtyId, function (surgeons) {
                PopulateSurgeonDropDown(surgeons);

                specialty.loadBundle(specialtyId, function (bundles) {
                    PopulateBundleDropDown(bundles);
                }
                );
            });
        }

        function CardFlowRoomAPIcall(bundleId, userId) {
            if (bundleId == null) {
                $('#Card').val('');
                $('#defaultFlow').val('');
                $('#defaultRoom').val('');

                return;
            }

            card.getBundleDefault(bundleId, userId,
                function (data) {
                    $('#defaultFlow').val(data.FlowDescription);
                    $('#defaultRoom').val(data.RoomDescription);

                    $('#Card').empty();
                    $.each(data.Cards, function (i, item) {
                        $('#Card').append($('<option>', {
                            value: item.CardID,
                            text: item.CardDescription
                        }));
                    });

                    $('#Card').val(data.CardID);
                });
        }

        function SurgeonPreferencesAPIcall(userId) {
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

            var userId = $('#surgeonName').val();
            SurgeonPreferencesAPIcall(userId);
        }

        function PopulateBundleDropDown(data) {
            $('#Bundle').empty();
            $('#Bundle').append($('<option value="-1">System Cards</option>'));
            $.each(data, function (i, item) {
                $('#Bundle').append($('<option>', {
                    value: item.BundleID,
                    text: item.BundleDescription
                }));
            });
            //Grab the bundle value, and call DefaultCardFlowRoom
            var bundleId = $('#Bundle').val();
            var userId = $('#surgeonName').val();
            CardFlowRoomAPIcall(bundleId, userId);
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
            if (patientId == '') {
                alert('Patient ID is required');
                return;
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
                $('#Bundle').val(),
                $('#Card').val(),
                $('#Laterality').val(),
                $('#case-profile').val(),
                $('#surgeon-preference').val(),
                $('#tray-group').val(),
                $('#secondarySurgeon').val(),
                surgeryDate, //scheduleDate (dateTime) "03/05/2018 22:14:34.303Z"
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