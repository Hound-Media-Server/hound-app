import { View, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import { ThemedText } from "@/components/ThemedText";
import HorizontalList from "@/components/HorizontalList";
import ParallaxScrollView from "@/components/ParallaxScrollView";
import SeasonSection from "@/components/media_page/SeasonSection";
import { getAddToCollectionUrl } from "@/utils/navigation";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import { useModalStore } from "@/stores/modalStore";
import { useWatchlist } from "@/services/collectionService";
import { MediaTypeTVShow } from "@/constants/MediaTypes";
import { TVDetailsProps } from "@/app/tv/[id]";
import MediaPageTitle from "@/components/media_page/MediaPageTitle";
import SectionHeader from "@/components/media_page/SectionHeader";
import OverviewSkeleton from "@/components/media_page/OverviewSkeleton";
import MediaScores from "@/components/media_page/MediaScores";
import { useMediaScores } from "@/services/mediaDetailsService";
import { formatMediaMetadata, normalizeOverview } from "@/utils/mediaMetadata";

export default function TVDetails({
  id,
  details,
  continueWatching,
  playLabel,
  handlePlayPress,
  handleRewatch,
}: TVDetailsProps) {
  const openModal = useModalStore((s) => s.open);
  const watchlist = useWatchlist(details);
  const { data: scores, isWaiting: isScoresWaiting } = useMediaScores(
    MediaTypeTVShow,
    id,
  );

  const creators = details?.creators?.map((item: any) => item.name).join(", ");
  const metadata = formatMediaMetadata(details);
  // if first season is specials, move it to the end
  const seasonsData =
    details?.seasons?.[0]?.season_number === 0
      ? [...details.seasons.slice(1), details.seasons[0]]
      : details?.seasons;
  return (
    <>
      <View className="flex-1 relative bg-primary">
        <ParallaxScrollView
          headerHeight={300}
          headerImage={
            details?.backdrop_uri ? (
              <Image
                source={{ uri: details?.backdrop_uri }}
                className="absolute w-full h-96"
                contentFit="cover"
              />
            ) : (
              <View className="absolute w-full h-96 bg-zinc-900 border-b border-zinc-800" />
            )
          }
        >
          <View className="px-5 sm:px-8 md:px-24 pb-8">
            <View className="me-5">
              <MediaPageTitle
                title={details?.media_title}
                logoUri={details?.logo_uri}
              />
              {!!metadata && (
                <ThemedText
                  className="text-secondary mt-1 opacity-80 sm:text-lg"
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {metadata}
                </ThemedText>
              )}
              {!!creators && (
                <ThemedText className="text-gray-300 mt-1 sm:text-lg">
                  {creators}
                </ThemedText>
              )}
              {isScoresWaiting ? (
                <OverviewSkeleton />
              ) : (
                <ThemedText className="text-gray-400 text-md sm:text-lg mt-1">
                  {normalizeOverview(
                    scores?.short_overview || details?.overview,
                  )}
                </ThemedText>
              )}
              <MediaScores scores={scores} />
            </View>
            <View className="flex-row gap-3">
              <TouchableOpacity
                focusable
                hasTVPreferredFocus
                onPress={handlePlayPress}
                activeOpacity={0.75}
                className="p-2 mt-3 bg-secondary rounded-2xl w-[120px] sm:w-[150px] items-center"
              >
                <ThemedText className="text-primary text-md sm:text-lg">
                  {playLabel}
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  watchlist.supported
                    ? watchlist.toggle()
                    : router.push(
                        getAddToCollectionUrl(
                          MediaTypeTVShow,
                          details?.media_source,
                          details?.source_id,
                        ),
                      )
                }
                activeOpacity={0.75}
                className="p-2 mt-3 bg-gray-300 rounded-2xl w-11 h-11 items-center justify-center"
              >
                <Ionicons
                  name={watchlist.inWatchlist ? "bookmark" : "bookmark-outline"}
                  size={20}
                  color="black"
                />
              </TouchableOpacity>
            </View>
            {!!details?.cast?.length && (
              <View className="mt-2">
                <SectionHeader>Cast</SectionHeader>
                <View className="-mx-5">
                  <HorizontalList
                    itemData={details?.cast}
                    itemType="cast"
                    showDescription={true}
                  />
                </View>
              </View>
            )}
            {!!details?.seasons?.length && (
              <View className="mt-2">
                <SectionHeader>Episodes</SectionHeader>
                <SeasonSection
                  sourceID={id as string}
                  seasons={seasonsData}
                  defaultSeason={seasonsData[0]?.season_number}
                  mediaTitle={details?.media_title}
                />
              </View>
            )}
            {details?.recommendations?.length > 0 && (
              <View className="mt-2">
                <SectionHeader>
                  Similar Shows
                </SectionHeader>
                <View className="-mx-5">
                  <HorizontalList
                    itemData={details.recommendations}
                    itemType="compact"
                  />
                </View>
              </View>
            )}
          </View>
        </ParallaxScrollView>
        <TouchableOpacity
          onPress={() =>
            openModal({
              type: "playOptions",
              props: {
                mediaItem: {
                  ...details,
                  watch_progress: continueWatching?.watch_progress,
                  next_episode: continueWatching?.next_episode,
                },
                modalTitle: details?.media_title,
                autoFocus: true,
                showRewatch: true,
                showCollections: true,
              },
            })
          }
          activeOpacity={0.75}
          className="absolute top-12 right-4 z-50 p-2"
        >
          <Ionicons name="ellipsis-vertical" size={24} color="white" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.back()}
          activeOpacity={0.75}
          className="absolute top-12 left-4 z-50 p-2"
        >
          <Ionicons name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <View className="ms-5 me-5 sm:px-8 md:px-24"></View>
      </View>
    </>
  );
}
